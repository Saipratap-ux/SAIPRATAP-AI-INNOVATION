import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  Announcement,
  AssignmentSubmission,
  Certificate,
  ContactInquiry,
  Course,
  Enrollment,
  LessonProgress,
  QuizAttempt,
  User,
} from '../src/types/index.ts';
import { SEED_ANNOUNCEMENTS, SEED_COURSES } from './seedData.ts';

export interface StoredUser extends User {
  passwordHash: string;
}

export interface DatabaseState {
  users: StoredUser[];
  courses: Course[];
  enrollments: Enrollment[];
  lessonProgress: LessonProgress[];
  quizAttempts: QuizAttempt[];
  submissions: AssignmentSubmission[];
  certificates: Certificate[];
  announcements: Announcement[];
  inquiries: ContactInquiry[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createInitialState(): DatabaseState {
  return {
    users: [],
    courses: structuredClone(SEED_COURSES),
    enrollments: [],
    lessonProgress: [],
    quizAttempts: [],
    submissions: [],
    certificates: [],
    announcements: structuredClone(SEED_ANNOUNCEMENTS),
    inquiries: [],
  };
}

let cachedState: DatabaseState | null = null;

export function loadDb(): DatabaseState {
  if (cachedState) return cachedState;
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseState>;
      const initial = createInitialState();
      cachedState = {
        users: Array.isArray(parsed.users) ? parsed.users : initial.users,
        courses: Array.isArray(parsed.courses) && parsed.courses.length > 0 ? parsed.courses : initial.courses,
        enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : initial.enrollments,
        lessonProgress: Array.isArray(parsed.lessonProgress) ? parsed.lessonProgress : initial.lessonProgress,
        quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : initial.quizAttempts,
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : initial.submissions,
        certificates: Array.isArray(parsed.certificates) ? parsed.certificates : initial.certificates,
        announcements:
          Array.isArray(parsed.announcements) && parsed.announcements.length > 0
            ? parsed.announcements
            : initial.announcements,
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : initial.inquiries,
      };
      return cachedState;
    }
  } catch (err) {
    console.error('Failed to load existing database file, initializing fresh store:', err);
  }
  cachedState = createInitialState();
  saveDb(cachedState);
  return cachedState;
}

export function saveDb(state: DatabaseState): void {
  cachedState = state;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_PATH);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export function sanitizeUser(u: StoredUser): User {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    role: u.role,
    bio: u.bio,
    createdAt: u.createdAt,
  };
}
