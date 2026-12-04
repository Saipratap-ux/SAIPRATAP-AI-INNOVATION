import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import {
  hashPassword,
  loadDb,
  sanitizeUser,
  saveDb,
  verifyPassword,
  type StoredUser,
} from './server/store.ts';
import type {
  Assignment,
  Course,
  CourseModule,
  Lesson,
  Quiz,
  User,
} from './src/types/index.ts';
import { countAllLessons, findAssignmentById, findQuizById } from './server/seedData.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE = 'sai_session';
const RUNTIME_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || RUNTIME_SESSION_SECRET;
}

interface SessionPayload {
  userId: string;
  role: 'student' | 'admin';
  exp: number;
}

function signSession(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.userId || !parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${60 * 60 * 24 * 7}`,
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function isSafeHttpUrl(urlStr: string): boolean {
  if (!urlStr.trim()) return true;
  try {
    const parsed = new URL(urlStr.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
  usedCookieAuth?: boolean;
}

function resolveUser(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const db = loadDb();
  const authHeader = req.headers.authorization;
  let token: string | undefined;
  let fromCookie = false;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies[SESSION_COOKIE]) {
      token = cookies[SESSION_COOKIE];
      fromCookie = true;
    }
  }

  const session = verifySessionToken(token);
  if (session) {
    const found = db.users.find((u) => u.id === session.userId);
    if (found) {
      req.authUser = found;
      req.usedCookieAuth = fromCookie;
    }
  }
  next();
}

function requireCsrfGuard(req: AuthedRequest, res: Response): boolean {
  if (!req.usedCookieAuth) return true;
  const xrw = req.headers['x-requested-with'];
  if (xrw === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      // fall through
    }
  }
  res.status(403).json({ error: 'Cross-origin verification failed.' });
  return false;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Please sign in to access this feature.' });
    return;
  }
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !requireCsrfGuard(req, res)) {
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Administrator sign in required.' });
    return;
  }
  if (req.authUser.role !== 'admin') {
    res.status(403).json({ error: 'Administrator permissions required.' });
    return;
  }
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !requireCsrfGuard(req, res)) {
    return;
  }
  next();
}

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 64);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  app.use(resolveUser);

  // --- Health & Auth Status ---
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'SAIPRATAP AI INNOVATION' });
  });

  app.get('/api/auth/me', (req: AuthedRequest, res) => {
    const db = loadDb();
    const envPasscodeSet = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const adminClaimed = db.users.some((u) => u.role === 'admin');
    res.json({
      user: req.authUser ? sanitizeUser(req.authUser) : null,
      adminSetup: {
        configuredViaEnv: envPasscodeSet,
        adminClaimed,
      },
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const { fullName, email, password } = req.body ?? {};
    if (typeof fullName !== 'string' || fullName.trim().length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const db = loadDb();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const user: StoredUser = {
      id: `stu-${crypto.randomUUID()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      role: 'student',
      bio: '',
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };

    db.users.push(user);
    saveDb(db);

    const token = signSession({
      userId: user.id,
      role: 'student',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });
    setSessionCookie(req, res, token);
    res.status(201).json({ user: sanitizeUser(user), token });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const db = loadDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signSession({
      userId: user.id,
      role: user.role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });
    setSessionCookie(req, res, token);
    res.json({ user: sanitizeUser(user), token });
  });

  // First-run atomic administrator claim when ADMIN_PASSCODE env is not configured
  app.post('/api/auth/admin-claim', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(403).json({
        error: 'Administrator access is configured via server environment passcode.',
      });
      return;
    }
    const db = loadDb();
    if (db.users.some((u) => u.role === 'admin')) {
      res.status(409).json({
        error: 'An administrator account has already been claimed. Please sign in.',
      });
      return;
    }

    const { fullName, email, password } = req.body ?? {};
    if (typeof fullName !== 'string' || fullName.trim().length < 2) {
      res.status(400).json({ error: 'Administrator name is required.' });
      return;
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Valid administrator email is required.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    let adminUser: StoredUser;
    if (existing) {
      existing.role = 'admin';
      existing.fullName = fullName.trim();
      existing.passwordHash = hashPassword(password);
      adminUser = existing;
    } else {
      adminUser = {
        id: `adm-${crypto.randomUUID()}`,
        fullName: fullName.trim(),
        email: normalizedEmail,
        role: 'admin',
        bio: 'Academy Administrator',
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword(password),
      };
      db.users.push(adminUser);
    }
    saveDb(db);

    const token = signSession({
      userId: adminUser.id,
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });
    setSessionCookie(req, res, token);
    res.status(201).json({ user: sanitizeUser(adminUser), token });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const { email, password, passcode } = req.body ?? {};
    const db = loadDb();

    if (envPasscode) {
      if (typeof passcode !== 'string' || !passcode) {
        res.status(400).json({ error: 'Administrator passcode is required.' });
        return;
      }
      const givenBuf = Buffer.from(passcode);
      const expectedBuf = Buffer.from(envPasscode);
      if (givenBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(givenBuf, expectedBuf)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }
      const adminEmail =
        typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : 'admin@saipratap.ai';
      let adminUser = db.users.find((u) => u.role === 'admin' && u.email === adminEmail);
      if (!adminUser) {
        adminUser = {
          id: `adm-${crypto.randomUUID()}`,
          fullName: 'Academy Administrator',
          email: adminEmail,
          role: 'admin',
          bio: 'SAIPRATAP AI INNOVATION Administrator',
          createdAt: new Date().toISOString(),
          passwordHash: hashPassword(crypto.randomBytes(32).toString('hex')),
        };
        db.users.push(adminUser);
        saveDb(db);
      }
      const token = signSession({
        userId: adminUser.id,
        role: 'admin',
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      });
      setSessionCookie(req, res, token);
      res.json({ user: sanitizeUser(adminUser), token });
      return;
    }

    // Fallback to claimed admin credential hash
    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Administrator email and password are required.' });
      return;
    }
    const adminUser = db.users.find(
      (u) => u.role === 'admin' && u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!adminUser || !verifyPassword(password, adminUser.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }
    const token = signSession({
      userId: adminUser.id,
      role: 'admin',
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    });
    setSessionCookie(req, res, token);
    res.json({ user: sanitizeUser(adminUser), token });
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.patch('/api/profile', requireAuth, (req: AuthedRequest, res) => {
    const { fullName, bio } = req.body ?? {};
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.authUser!.id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (typeof fullName === 'string' && fullName.trim().length >= 2) {
      user.fullName = fullName.trim();
    }
    if (typeof bio === 'string') {
      user.bio = bio.trim().slice(0, 500);
    }
    saveDb(db);
    res.json({ user: sanitizeUser(user) });
  });

  // --- Public Catalog & Announcements ---
  app.get('/api/courses', (req: AuthedRequest, res) => {
    const db = loadDb();
    const includeUnpublished = req.authUser?.role === 'admin';
    const courses = includeUnpublished
      ? db.courses
      : db.courses.filter((c) => c.status === 'published');
    res.json({ courses });
  });

  app.get('/api/courses/:slug', (req: AuthedRequest, res) => {
    const db = loadDb();
    const course = db.courses.find(
      (c) => c.slug === req.params.slug || c.id === req.params.slug
    );
    if (!course || (course.status !== 'published' && req.authUser?.role !== 'admin')) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    res.json({ course });
  });

  app.get('/api/announcements', (_req, res) => {
    const db = loadDb();
    res.json({ announcements: db.announcements });
  });

  app.post('/api/contact', (req, res) => {
    const { name, email, topic, message } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (typeof message !== 'string' || message.trim().length < 8) {
      res.status(400).json({ error: 'Please enter a message of at least 8 characters.' });
      return;
    }
    const db = loadDb();
    const inquiry = {
      id: `inq-${crypto.randomUUID()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      topic: typeof topic === 'string' && topic.trim() ? topic.trim() : 'General Inquiry',
      message: message.trim().slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    saveDb(db);
    res.status(201).json({ inquiry, message: 'Thank you. Your inquiry has been recorded.' });
  });

  // --- Certificate Verification (Public) ---
  app.get('/api/certificates/verify/:code', (req, res) => {
    const db = loadDb();
    const code = req.params.code.trim().toUpperCase();
    const cert = db.certificates.find((c) => c.certificateCode.toUpperCase() === code);
    if (!cert) {
      res.status(404).json({ valid: false, error: 'Certificate ID not found in registry.' });
      return;
    }
    res.json({ valid: !cert.revoked, certificate: cert });
  });

  // --- Student Learning State ---
  app.get('/api/student/state', requireAuth, (req: AuthedRequest, res) => {
    const db = loadDb();
    const userId = req.authUser!.id;
    res.json({
      enrollments: db.enrollments.filter((e) => e.userId === userId),
      progress: db.lessonProgress.filter((p) => p.userId === userId),
      quizAttempts: db.quizAttempts.filter((q) => q.userId === userId),
      submissions: db.submissions.filter((s) => s.userId === userId),
      certificates: db.certificates.filter((c) => c.userId === userId),
    });
  });

  app.post('/api/enrollments', requireAuth, (req: AuthedRequest, res) => {
    const { courseId } = req.body ?? {};
    if (typeof courseId !== 'string') {
      res.status(400).json({ error: 'courseId is required.' });
      return;
    }
    const db = loadDb();
    const course = db.courses.find((c) => c.id === courseId && c.status === 'published');
    if (!course) {
      res.status(404).json({ error: 'Published course not found.' });
      return;
    }
    const userId = req.authUser!.id;
    const existing = db.enrollments.find((e) => e.userId === userId && e.courseId === courseId);
    if (existing) {
      res.json({ enrollment: existing });
      return;
    }
    const enrollment = {
      id: `enr-${crypto.randomUUID()}`,
      userId,
      courseId,
      enrolledAt: new Date().toISOString(),
    };
    db.enrollments.push(enrollment);
    saveDb(db);
    res.status(201).json({ enrollment });
  });

  app.post('/api/progress/toggle', requireAuth, (req: AuthedRequest, res) => {
    const { courseId, lessonId } = req.body ?? {};
    if (typeof courseId !== 'string' || typeof lessonId !== 'string') {
      res.status(400).json({ error: 'courseId and lessonId are required.' });
      return;
    }
    const db = loadDb();
    const userId = req.authUser!.id;

    // Auto-enroll on first lesson completion so learners are never blocked
    if (!db.enrollments.some((e) => e.userId === userId && e.courseId === courseId)) {
      db.enrollments.push({
        id: `enr-${crypto.randomUUID()}`,
        userId,
        courseId,
        enrolledAt: new Date().toISOString(),
      });
    }

    const existingIdx = db.lessonProgress.findIndex(
      (p) => p.userId === userId && p.lessonId === lessonId
    );
    let completed = false;
    if (existingIdx >= 0) {
      db.lessonProgress.splice(existingIdx, 1);
      completed = false;
    } else {
      db.lessonProgress.push({
        userId,
        courseId,
        lessonId,
        completedAt: new Date().toISOString(),
      });
      completed = true;
    }
    saveDb(db);
    res.json({ completed, progress: db.lessonProgress.filter((p) => p.userId === userId) });
  });

  app.post('/api/quizzes/:quizId/attempt', requireAuth, (req: AuthedRequest, res) => {
    const { answers } = req.body ?? {};
    if (!Array.isArray(answers)) {
      res.status(400).json({ error: 'answers array is required.' });
      return;
    }
    const db = loadDb();
    const quiz = findQuizById(db.courses, req.params.quizId);
    if (!quiz) {
      res.status(404).json({ error: 'Quiz not found.' });
      return;
    }
    if (quiz.questions.length === 0) {
      res.status(400).json({ error: 'This quiz has no questions yet.' });
      return;
    }

    let correctCount = 0;
    const feedback = quiz.questions.map((q, idx) => {
      const selected = typeof answers[idx] === 'number' ? answers[idx] : -1;
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) correctCount += 1;
      return {
        questionId: q.id,
        isCorrect,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    });

    const score = Math.round((correctCount / quiz.questions.length) * 100);
    const passed = score >= quiz.passingScore;
    const attempt = {
      id: `qa-${crypto.randomUUID()}`,
      userId: req.authUser!.id,
      quizId: quiz.id,
      courseId: quiz.courseId,
      score,
      passed,
      attemptedAt: new Date().toISOString(),
    };
    db.quizAttempts.push(attempt);
    saveDb(db);
    res.status(201).json({ attempt, feedback });
  });

  app.post('/api/assignments/:assignmentId/submit', requireAuth, (req: AuthedRequest, res) => {
    const { submissionText, submissionUrl } = req.body ?? {};
    if (typeof submissionText !== 'string' || submissionText.trim().length < 10) {
      res.status(400).json({ error: 'Please include at least 10 characters describing your solution.' });
      return;
    }
    const cleanUrl = typeof submissionUrl === 'string' ? submissionUrl.trim() : '';
    if (!isSafeHttpUrl(cleanUrl)) {
      res.status(400).json({ error: 'Project URL must use http:// or https://.' });
      return;
    }
    const db = loadDb();
    const assignment = findAssignmentById(db.courses, req.params.assignmentId);
    if (!assignment) {
      res.status(404).json({ error: 'Assignment not found.' });
      return;
    }

    const submission = {
      id: `sub-${crypto.randomUUID()}`,
      userId: req.authUser!.id,
      assignmentId: assignment.id,
      courseId: assignment.courseId,
      submissionText: submissionText.trim().slice(0, 4000),
      submissionUrl: cleanUrl,
      status: 'submitted' as const,
      feedback: '',
      submittedAt: new Date().toISOString(),
    };
    db.submissions.push(submission);
    saveDb(db);
    res.status(201).json({ submission });
  });

  // Claim a free verified certificate once all complete lessons & module quizzes in the course are passed
  app.post('/api/certificates/claim', requireAuth, (req: AuthedRequest, res) => {
    const { courseId } = req.body ?? {};
    if (typeof courseId !== 'string') {
      res.status(400).json({ error: 'courseId is required.' });
      return;
    }
    const db = loadDb();
    const course = db.courses.find((c) => c.id === courseId);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    const userId = req.authUser!.id;
    const existing = db.certificates.find(
      (c) => c.userId === userId && c.courseId === courseId && !c.revoked
    );
    if (existing) {
      res.json({ certificate: existing });
      return;
    }

    const completeLessons = course.modules
      .flatMap((m) => m.lessons)
      .filter((l) => l.contentStatus === 'complete');
    if (completeLessons.length === 0) {
      res.status(400).json({ error: 'This course does not yet have complete lessons for certification.' });
      return;
    }
    const completedSet = new Set(
      db.lessonProgress.filter((p) => p.userId === userId && p.courseId === courseId).map((p) => p.lessonId)
    );
    const missingLessons = completeLessons.filter((l) => !completedSet.has(l.id));
    if (missingLessons.length > 0) {
      res.status(400).json({
        error: `Complete all ${completeLessons.length} published lessons first (${missingLessons.length} remaining).`,
      });
      return;
    }

    const requiredQuizzes = course.modules.map((m) => m.quiz).filter((q): q is Quiz => Boolean(q));
    for (const quiz of requiredQuizzes) {
      const passed = db.quizAttempts.some(
        (qa) => qa.userId === userId && qa.quizId === quiz.id && qa.passed
      );
      if (!passed) {
        res.status(400).json({
          error: `Pass "${quiz.title}" (${quiz.passingScore}%+) before claiming your certificate.`,
        });
        return;
      }
    }

    const code = `SAI-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const certificate = {
      id: `cert-${crypto.randomUUID()}`,
      certificateCode: code,
      userId,
      studentName: req.authUser!.fullName,
      courseId: course.id,
      courseTitle: course.title,
      issuedAt: new Date().toISOString(),
      revoked: false,
    };
    db.certificates.push(certificate);
    saveDb(db);
    res.status(201).json({ certificate });
  });

  // --- SAI AI Tutor (Server-Side Gemini API) ---
  app.post('/api/ai/tutor', async (req, res) => {
    const { mode, topic, prompt, history } = req.body ?? {};
    if (typeof prompt !== 'string' || prompt.trim().length < 2) {
      res.status(400).json({ error: 'Please enter a question or prompt.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'SAI AI Tutor is waiting for GEMINI_API_KEY in Settings -> Secrets. You can still use the built-in course notes and interactive quizzes while configuring your key.',
      });
      return;
    }

    const modeInstructions: Record<string, string> = {
      topic:
        'You are SAI AI Tutor at SAIPRATAP AI INNOVATION. Explain AI, machine learning, and engineering concepts with clear intuition, crisp structure, and practical TypeScript/Python examples.',
      coding:
        'You are SAI AI Tutor acting as a senior full-stack and AI code mentor. Debug code, explain root causes clearly, and provide clean TypeScript/React/Python snippets.',
      prompting:
        'You are SAI AI Tutor specializing in Prompt Engineering. Critique prompts, add role constraints, input delimiters, few-shot examples, and JSON schema recommendations.',
      english:
        'You are SAI AI Tutor for Spoken English & Technical Communication. Help the student practice fluent interview answers, correct grammar gently, and offer a natural spoken phrasing alternative.',
      project:
        'You are SAI AI Tutor guiding a student capstone project. Break the idea into architecture, milestones, API contracts, and evaluation checks.',
    };

    const sysInstruction =
      modeInstructions[typeof mode === 'string' ? mode : 'topic'] || modeInstructions.topic;

    const historyText = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h: { role?: string; content?: string }) => `${h.role === 'assistant' ? 'Tutor' : 'Student'}: ${String(h.content ?? '')}`)
          .join('\n')
      : '';

    const fullPrompt = [
      topic ? `Focus Topic: ${String(topic)}` : '',
      historyText ? `Recent Context:\n${historyText}` : '',
      `Student Question:\n${prompt.trim().slice(0, 3000)}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          systemInstruction: sysInstruction,
        },
      });
      res.json({ reply: response.text ?? 'No response generated.' });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'AI Tutor upstream error.';
      res.status(502).json({ error: `SAI AI Tutor request failed: ${message}` });
    }
  });

  app.post('/api/ai/quiz', async (req, res) => {
    const { topic, difficulty } = req.body ?? {};
    if (typeof topic !== 'string' || topic.trim().length < 2) {
      res.status(400).json({ error: 'Please enter a topic for quiz generation.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Practice quiz generation requires GEMINI_API_KEY configured in Settings -> Secrets.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 3 multiple-choice practice questions on "${topic.trim()}" at ${typeof difficulty === 'string' ? difficulty : 'intermediate'} difficulty.`,
        config: {
          systemInstruction:
            'You are a technical instructor at SAIPRATAP AI INNOVATION. Produce accurate 4-option multiple-choice questions with concise explanations.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });
      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to generate quiz.';
      res.status(502).json({ error: `Quiz generation failed: ${message}` });
    }
  });

  // --- Admin Management APIs ---
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = loadDb();
    const allLessons = countAllLessons(db.courses);
    const students = db.users.filter((u) => u.role === 'student').map(sanitizeUser);

    const enrichedSubmissions = db.submissions.map((s) => {
      const student = db.users.find((u) => u.id === s.userId);
      return {
        ...s,
        studentName: student?.fullName || 'Student',
        studentEmail: student?.email || '',
      };
    });

    res.json({
      analytics: {
        totalStudents: students.length,
        totalCourses: db.courses.length,
        publishedCourses: db.courses.filter((c) => c.status === 'published').length,
        totalLessons: allLessons.length,
        completedLessonsCount: db.lessonProgress.length,
        totalEnrollments: db.enrollments.length,
        totalQuizAttempts: db.quizAttempts.length,
        totalSubmissions: db.submissions.length,
        totalCertificates: db.certificates.length,
        totalInquiries: db.inquiries.length,
      },
      students,
      submissions: enrichedSubmissions,
      certificates: db.certificates,
      announcements: db.announcements,
      inquiries: db.inquiries,
    });
  });

  app.post('/api/admin/courses', requireAdmin, (req, res) => {
    const { title, category, level, summary, description, duration, imageUrl, featured, status } =
      req.body ?? {};
    if (typeof title !== 'string' || title.trim().length < 3) {
      res.status(400).json({ error: 'Course title must be at least 3 characters.' });
      return;
    }
    const cleanImg = typeof imageUrl === 'string' ? imageUrl.trim() : '';
    if (cleanImg && !cleanImg.startsWith('/') && !isSafeHttpUrl(cleanImg)) {
      res.status(400).json({ error: 'Invalid course image URL.' });
      return;
    }

    const db = loadDb();
    const baseSlug = slugify(title);
    const slug = db.courses.some((c) => c.slug === baseSlug)
      ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
      : baseSlug;

    const course: Course = {
      id: `course-${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title: title.trim(),
      category: typeof category === 'string' && category.trim() ? category.trim() : 'AI Foundations',
      level: typeof level === 'string' && level.trim() ? level.trim() : 'Beginner',
      summary: typeof summary === 'string' ? summary.trim() : title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      duration: typeof duration === 'string' && duration.trim() ? duration.trim() : '4 Weeks · Self-Paced',
      imageUrl: cleanImg || '/src/assets/images/course_ai_unlocked_1796360129852.jpg',
      featured: Boolean(featured),
      isFree: true,
      priceInr: 0,
      status: status === 'draft' || status === 'in_progress' ? status : 'published',
      modules: [],
    };
    db.courses.push(course);
    saveDb(db);
    res.status(201).json({ course });
  });

  app.put('/api/admin/courses/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const course = db.courses.find((c) => c.id === req.params.id);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    const { title, category, level, summary, description, duration, featured, status } = req.body ?? {};
    if (typeof title === 'string' && title.trim().length >= 3) course.title = title.trim();
    if (typeof category === 'string' && category.trim()) course.category = category.trim();
    if (typeof level === 'string' && level.trim()) course.level = level.trim();
    if (typeof summary === 'string') course.summary = summary.trim();
    if (typeof description === 'string') course.description = description.trim();
    if (typeof duration === 'string' && duration.trim()) course.duration = duration.trim();
    if (typeof featured === 'boolean') course.featured = featured;
    if (status === 'published' || status === 'draft' || status === 'in_progress') {
      course.status = status;
    }
    course.isFree = true;
    course.priceInr = 0;
    saveDb(db);
    res.json({ course });
  });

  app.delete('/api/admin/courses/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const idx = db.courses.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    db.courses.splice(idx, 1);
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/courses/:courseId/modules', requireAdmin, (req, res) => {
    const db = loadDb();
    const course = db.courses.find((c) => c.id === req.params.courseId);
    if (!course) {
      res.status(404).json({ error: 'Course not found.' });
      return;
    }
    const { title, objectives } = req.body ?? {};
    if (typeof title !== 'string' || title.trim().length < 2) {
      res.status(400).json({ error: 'Module title is required.' });
      return;
    }
    const mod: CourseModule = {
      id: `mod-${crypto.randomUUID().slice(0, 8)}`,
      courseId: course.id,
      orderIndex: course.modules.length + 1,
      title: title.trim(),
      objectives: Array.isArray(objectives)
        ? objectives.map((o) => String(o).trim()).filter(Boolean)
        : [],
      lessons: [],
    };
    course.modules.push(mod);
    saveDb(db);
    res.status(201).json({ module: mod });
  });

  app.post('/api/admin/modules/:moduleId/lessons', requireAdmin, (req, res) => {
    const db = loadDb();
    let targetModule: CourseModule | undefined;
    for (const c of db.courses) {
      targetModule = c.modules.find((m) => m.id === req.params.moduleId);
      if (targetModule) break;
    }
    if (!targetModule) {
      res.status(404).json({ error: 'Module not found.' });
      return;
    }
    const {
      title,
      durationMinutes,
      contentMarkdown,
      practicalExample,
      videoUrl,
      resourcePdfTitle,
      resourcePdfContent,
      contentStatus,
    } = req.body ?? {};

    if (typeof title !== 'string' || title.trim().length < 2) {
      res.status(400).json({ error: 'Lesson title is required.' });
      return;
    }
    const cleanVideo = typeof videoUrl === 'string' ? videoUrl.trim() : '';
    if (!isSafeHttpUrl(cleanVideo)) {
      res.status(400).json({ error: 'Video URL must start with http:// or https://.' });
      return;
    }

    const lesson: Lesson = {
      id: `les-${crypto.randomUUID().slice(0, 8)}`,
      moduleId: targetModule.id,
      courseId: targetModule.courseId,
      orderIndex: targetModule.lessons.length + 1,
      title: title.trim(),
      durationMinutes: Number(durationMinutes) > 0 ? Number(durationMinutes) : 15,
      contentMarkdown: typeof contentMarkdown === 'string' ? contentMarkdown.trim() : '',
      practicalExample: typeof practicalExample === 'string' ? practicalExample.trim() : '',
      videoUrl: cleanVideo,
      resourcePdfTitle: typeof resourcePdfTitle === 'string' ? resourcePdfTitle.trim() : '',
      resourcePdfContent: typeof resourcePdfContent === 'string' ? resourcePdfContent.trim() : '',
      contentStatus: contentStatus === 'needs_content' ? 'needs_content' : 'complete',
    };
    targetModule.lessons.push(lesson);
    saveDb(db);
    res.status(201).json({ lesson });
  });

  app.post('/api/admin/modules/:moduleId/quiz', requireAdmin, (req, res) => {
    const db = loadDb();
    let targetModule: CourseModule | undefined;
    for (const c of db.courses) {
      targetModule = c.modules.find((m) => m.id === req.params.moduleId);
      if (targetModule) break;
    }
    if (!targetModule) {
      res.status(404).json({ error: 'Module not found.' });
      return;
    }
    const { title, passingScore, questions } = req.body ?? {};
    if (typeof title !== 'string' || !Array.isArray(questions) || questions.length === 0) {
      res.status(400).json({ error: 'Quiz title and at least one question are required.' });
      return;
    }
    const quiz: Quiz = {
      id: targetModule.quiz?.id || `quiz-${crypto.randomUUID().slice(0, 8)}`,
      moduleId: targetModule.id,
      courseId: targetModule.courseId,
      title: title.trim(),
      passingScore: Number(passingScore) > 0 ? Number(passingScore) : 70,
      questions: questions.map((q: { prompt?: string; options?: string[]; correctIndex?: number; explanation?: string }, i: number) => ({
        id: `q-${crypto.randomUUID().slice(0, 6)}-${i}`,
        prompt: String(q.prompt ?? '').trim(),
        options: Array.isArray(q.options) ? q.options.map((o) => String(o).trim()) : [],
        correctIndex: Number(q.correctIndex) || 0,
        explanation: String(q.explanation ?? '').trim(),
      })),
    };
    targetModule.quiz = quiz;
    saveDb(db);
    res.status(201).json({ quiz });
  });

  app.post('/api/admin/modules/:moduleId/assignment', requireAdmin, (req, res) => {
    const db = loadDb();
    let targetModule: CourseModule | undefined;
    for (const c of db.courses) {
      targetModule = c.modules.find((m) => m.id === req.params.moduleId);
      if (targetModule) break;
    }
    if (!targetModule) {
      res.status(404).json({ error: 'Module not found.' });
      return;
    }
    const { title, instructions, deliverableType } = req.body ?? {};
    if (typeof title !== 'string' || typeof instructions !== 'string') {
      res.status(400).json({ error: 'Assignment title and instructions are required.' });
      return;
    }
    const assignment: Assignment = {
      id: targetModule.assignment?.id || `assign-${crypto.randomUUID().slice(0, 8)}`,
      moduleId: targetModule.id,
      courseId: targetModule.courseId,
      title: title.trim(),
      instructions: instructions.trim(),
      deliverableType: typeof deliverableType === 'string' && deliverableType.trim() ? deliverableType.trim() : 'project_url',
    };
    targetModule.assignment = assignment;
    saveDb(db);
    res.status(201).json({ assignment });
  });

  app.patch('/api/admin/submissions/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const sub = db.submissions.find((s) => s.id === req.params.id);
    if (!sub) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    const { feedback, status } = req.body ?? {};
    if (typeof feedback === 'string') sub.feedback = feedback.trim();
    if (status === 'submitted' || status === 'reviewed') sub.status = status;
    saveDb(db);
    res.json({ submission: sub });
  });

  app.post('/api/admin/certificates/issue', requireAdmin, (req, res) => {
    const { userId, courseId } = req.body ?? {};
    const db = loadDb();
    const student = db.users.find((u) => u.id === userId);
    const course = db.courses.find((c) => c.id === courseId);
    if (!student || !course) {
      res.status(404).json({ error: 'Student or course not found.' });
      return;
    }
    const code = `SAI-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const certificate = {
      id: `cert-${crypto.randomUUID()}`,
      certificateCode: code,
      userId: student.id,
      studentName: student.fullName,
      courseId: course.id,
      courseTitle: course.title,
      issuedAt: new Date().toISOString(),
      revoked: false,
    };
    db.certificates.unshift(certificate);
    saveDb(db);
    res.status(201).json({ certificate });
  });

  app.patch('/api/admin/certificates/:id', requireAdmin, (req, res) => {
    const db = loadDb();
    const cert = db.certificates.find((c) => c.id === req.params.id);
    if (!cert) {
      res.status(404).json({ error: 'Certificate not found.' });
      return;
    }
    cert.revoked = Boolean(req.body?.revoked);
    saveDb(db);
    res.json({ certificate: cert });
  });

  app.post('/api/admin/announcements', requireAdmin, (req, res) => {
    const { title, body, category } = req.body ?? {};
    if (typeof title !== 'string' || typeof body !== 'string' || !title.trim() || !body.trim()) {
      res.status(400).json({ error: 'Announcement title and body are required.' });
      return;
    }
    const db = loadDb();
    const announcement = {
      id: `ann-${crypto.randomUUID()}`,
      title: title.trim(),
      body: body.trim(),
      category: typeof category === 'string' && category.trim() ? category.trim() : 'Academy Update',
      publishedAt: new Date().toISOString(),
    };
    db.announcements.unshift(announcement);
    saveDb(db);
    res.status(201).json({ announcement });
  });

  // --- Vite Dev Middleware or Production Static Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAIPRATAP AI INNOVATION server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
