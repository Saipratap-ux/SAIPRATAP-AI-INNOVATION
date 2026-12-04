import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  BookPlus,
  Megaphone,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { apiRequest } from '../services/api.ts';
import type {
  AdminAnalytics,
  Announcement,
  AssignmentSubmission,
  Certificate,
  ContactInquiry,
  User,
} from '../types/index.ts';

interface AdminOverviewResponse {
  analytics: AdminAnalytics;
  students: User[];
  submissions: AssignmentSubmission[];
  certificates: Certificate[];
  announcements: Announcement[];
  inquiries: ContactInquiry[];
}

export function AdminDashboard() {
  const { user, adminSetup, courses, claimAdmin, adminLogin, refreshCourses, logout } = useAuth();

  // Auth gate state
  const [authName, setAuthName] = useState('Saipratap Dansana');
  const [authEmail, setAuthEmail] = useState('saipratapdansana@gmail.com');
  const [authPassword, setAuthPassword] = useState('');
  const [authPasscode, setAuthPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Console state
  const [tab, setTab] = useState<'overview' | 'courses' | 'students' | 'certificates' | 'comms'>(
    'overview'
  );
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Course creation state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('AI Foundations');
  const [courseLevel, setCourseLevel] = useState('Intermediate');
  const [courseSummary, setCourseSummary] = useState('');

  // Module / Lesson creation state
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleObjectives, setModuleObjectives] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('20');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonExample, setLessonExample] = useState('');
  const [lessonPdfTitle, setLessonPdfTitle] = useState('');

  // Quiz & Assignment builder state
  const [quizTitle, setQuizTitle] = useState('');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [quizOptA, setQuizOptA] = useState('');
  const [quizOptB, setQuizOptB] = useState('');
  const [quizOptC, setQuizOptC] = useState('');
  const [quizCorrectIdx, setQuizCorrectIdx] = useState('0');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignInstructions, setAssignInstructions] = useState('');

  // Submissions review
  const [reviewFeedback, setReviewFeedback] = useState<Record<string, string>>({});

  // Certificate issuance
  const [certStudentId, setCertStudentId] = useState('');
  const [certCourseId, setCertCourseId] = useState('');

  // Announcements
  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState('Academy Update');
  const [annBody, setAnnBody] = useState('');

  const loadOverview = useCallback(async () => {
    try {
      const data = await apiRequest<AdminOverviewResponse>('/api/admin/overview');
      setOverview(data);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load admin data.');
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      void loadOverview();
    }
  }, [user, loadOverview]);

  useEffect(() => {
    if (courses.length > 0 && !selectedCourseId) {
      setSelectedCourseId(courses[0].id);
      if (courses[0].modules[0]) {
        setSelectedModuleId(courses[0].modules[0].id);
      }
    }
  }, [courses, selectedCourseId]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (adminSetup.configuredViaEnv) {
        await adminLogin({ email: authEmail, passcode: authPasscode });
      } else if (!adminSetup.adminClaimed) {
        await claimAdmin(authName, authEmail, authPassword);
      } else {
        await adminLogin({ email: authEmail, password: authPassword });
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Administrator sign in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D152B]">
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-cyan-400">
            <ShieldCheck className="h-4 w-4" />
            <span>Administrator Access</span>
          </div>

          {adminSetup.configuredViaEnv ? (
            <>
              <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                Sign In with Server Passcode
              </h1>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                Enter the administrator passcode configured in Settings -&gt; Secrets.
              </p>
            </>
          ) : !adminSetup.adminClaimed ? (
            <>
              <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                Claim Administrator Account
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                First-run setup: create the primary administrator credentials for this academy instance. This setup form locks immediately once claimed.
              </p>
            </>
          ) : (
            <>
              <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                Administrator Sign In
              </h1>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                Sign in with your claimed administrator email and password.
              </p>
            </>
          )}

          <form onSubmit={handleAdminAuth} className="mt-6 space-y-4">
            {authError && (
              <div className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                {authError}
              </div>
            )}

            {!adminSetup.configuredViaEnv && !adminSetup.adminClaimed && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Administrator Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>

            {adminSetup.configuredViaEnv ? (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Server Passcode
                </label>
                <input
                  type="password"
                  required
                  value={authPasscode}
                  onChange={(e) => setAuthPasscode(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {!adminSetup.adminClaimed ? 'Choose Password (8+ characters)' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="h-11 w-full rounded-lg bg-violet-700 text-sm font-semibold text-white hover:bg-violet-600 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950"
            >
              {authBusy
                ? 'Verifying...'
                : !adminSetup.configuredViaEnv && !adminSetup.adminClaimed
                  ? 'Claim Admin & Open Console'
                  : 'Sign In to Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const activeCourse = courses.find((c) => c.id === selectedCourseId);

  const runAction = async (fn: () => Promise<void>, successMsg: string) => {
    setErrorBanner('');
    setFeedbackBanner('');
    try {
      await fn();
      setFeedbackBanner(successMsg);
      await Promise.all([refreshCourses(), loadOverview()]);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    void runAction(async () => {
      await apiRequest('/api/admin/courses', {
        method: 'POST',
        body: JSON.stringify({
          title: courseTitle,
          category: courseCategory,
          level: courseLevel,
          summary: courseSummary,
          description: courseSummary,
        }),
      });
      setCourseTitle('');
      setCourseSummary('');
    }, 'Course created and published at ₹0.');
  };

  const handleDeleteCourse = (courseId: string) => {
    void runAction(async () => {
      await apiRequest(`/api/admin/courses/${courseId}`, { method: 'DELETE' });
    }, 'Course deleted.');
  };

  const handleToggleCourseStatus = (courseId: string, nextStatus: 'published' | 'draft') => {
    void runAction(async () => {
      await apiRequest(`/api/admin/courses/${courseId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
    }, `Course marked ${nextStatus}.`);
  };

  const handleAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    void runAction(async () => {
      const res = await apiRequest<{ module: { id: string } }>(
        `/api/admin/courses/${selectedCourseId}/modules`,
        {
          method: 'POST',
          body: JSON.stringify({
            title: moduleTitle,
            objectives: moduleObjectives.split('\n').map((s) => s.trim()).filter(Boolean),
          }),
        }
      );
      setSelectedModuleId(res.module.id);
      setModuleTitle('');
      setModuleObjectives('');
    }, 'Module added.');
  };

  const handleAddLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModuleId) return;
    void runAction(async () => {
      await apiRequest(`/api/admin/modules/${selectedModuleId}/lessons`, {
        method: 'POST',
        body: JSON.stringify({
          title: lessonTitle,
          durationMinutes: Number(lessonDuration),
          videoUrl: lessonVideoUrl,
          contentMarkdown: lessonContent,
          practicalExample: lessonExample,
          resourcePdfTitle: lessonPdfTitle,
          resourcePdfContent: lessonContent,
          contentStatus: 'complete',
        }),
      });
      setLessonTitle('');
      setLessonVideoUrl('');
      setLessonContent('');
      setLessonExample('');
      setLessonPdfTitle('');
    }, 'Lesson published.');
  };

  const handleCreateQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModuleId) return;
    void runAction(async () => {
      await apiRequest(`/api/admin/modules/${selectedModuleId}/quiz`, {
        method: 'POST',
        body: JSON.stringify({
          title: quizTitle,
          passingScore: 70,
          questions: [
            {
              prompt: quizQuestion,
              options: [quizOptA, quizOptB, quizOptC],
              correctIndex: Number(quizCorrectIdx),
              explanation: 'Verified by module instructor.',
            },
          ],
        }),
      });
      setQuizTitle('');
      setQuizQuestion('');
      setQuizOptA('');
      setQuizOptB('');
      setQuizOptC('');
    }, 'Module quiz saved.');
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedModuleId) return;
    void runAction(async () => {
      await apiRequest(`/api/admin/modules/${selectedModuleId}/assignment`, {
        method: 'POST',
        body: JSON.stringify({
          title: assignTitle,
          instructions: assignInstructions,
        }),
      });
      setAssignTitle('');
      setAssignInstructions('');
    }, 'Module assignment saved.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-violet-700 dark:text-cyan-400">
            SAIPRATAP AI INNOVATION · Admin Console
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Academy Operations &amp; Curriculum Manager
          </h1>
        </div>

        <button
          type="button"
          onClick={() => logout()}
          className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          Sign Out ({user.email})
        </button>
      </div>

      {/* Console Tabs */}
      <div className="mt-6 flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
        {[
          { id: 'overview', label: 'Analytics', icon: BarChart3 },
          { id: 'courses', label: 'Courses & Lessons', icon: BookPlus },
          { id: 'students', label: 'Students & Submissions', icon: Users },
          { id: 'certificates', label: 'Certificates', icon: Award },
          { id: 'comms', label: 'Announcements & Inbox', icon: Megaphone },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-violet-700 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {feedbackBanner && (
        <div className="mt-5 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          {feedbackBanner}
        </div>
      )}
      {errorBanner && (
        <div className="mt-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {errorBanner}
        </div>
      )}

      {/* Analytics Tab */}
      {tab === 'overview' && overview && (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: 'Registered Students', val: overview.analytics.totalStudents },
            { label: 'Total Courses', val: overview.analytics.totalCourses },
            { label: 'Total Lessons', val: overview.analytics.totalLessons },
            { label: 'Course Enrollments', val: overview.analytics.totalEnrollments },
            { label: 'Lessons Completed', val: overview.analytics.completedLessonsCount },
            { label: 'Quiz Attempts', val: overview.analytics.totalQuizAttempts },
            { label: 'Project Submissions', val: overview.analytics.totalSubmissions },
            { label: 'Issued Certificates', val: overview.analytics.totalCertificates },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D152B]"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                {stat.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Courses & Curriculum Builder Tab */}
      {tab === 'courses' && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <form
              onSubmit={handleCreateCourse}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]"
            >
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Add New Course (₹0 Free)
              </h2>
              <input
                type="text"
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Course title"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={courseCategory}
                  onChange={(e) => setCourseCategory(e.target.value)}
                  placeholder="Category"
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={courseLevel}
                  onChange={(e) => setCourseLevel(e.target.value)}
                  placeholder="Level"
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <textarea
                rows={2}
                required
                value={courseSummary}
                onChange={(e) => setCourseSummary(e.target.value)}
                placeholder="Short curriculum summary"
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="h-10 w-full rounded-lg bg-violet-700 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
              >
                Create Course
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Existing Courses
              </h2>
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {courses.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-2 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {c.title}
                      </p>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {c.status} · {c.modules.length} modules
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleCourseStatus(
                            c.id,
                            c.status === 'published' ? 'draft' : 'published'
                          )
                        }
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs dark:border-slate-700 dark:text-slate-200"
                      >
                        {c.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(c.id)}
                        aria-label={`Delete ${c.title}`}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Add Module, Lesson, Quiz &amp; Assignment
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Target Course
                  </label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedCourseId(nextId);
                      const found = courses.find((c) => c.id === nextId);
                      setSelectedModuleId(found?.modules[0]?.id || '');
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Target Module
                  </label>
                  <select
                    value={selectedModuleId}
                    onChange={(e) => setSelectedModuleId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  >
                    {activeCourse?.modules.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Add Module */}
              <form onSubmit={handleAddModule} className="mt-6 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <p className="text-xs font-semibold text-violet-700 dark:text-cyan-400">
                  1. Add Module to Selected Course
                </p>
                <input
                  type="text"
                  required
                  value={moduleTitle}
                  onChange={(e) => setModuleTitle(e.target.value)}
                  placeholder="Module title (e.g. MODULE 2: VECTOR DATABASES)"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                <textarea
                  rows={2}
                  value={moduleObjectives}
                  onChange={(e) => setModuleObjectives(e.target.value)}
                  placeholder="Learning objectives (one per line)"
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:text-white"
                >
                  Add Module
                </button>
              </form>

              {/* Add Lesson */}
              <form onSubmit={handleAddLesson} className="mt-6 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <p className="text-xs font-semibold text-violet-700 dark:text-cyan-400">
                  2. Add Lesson to Selected Module
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    placeholder="Lesson title"
                    className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm sm:col-span-2 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="number"
                    min={1}
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(e.target.value)}
                    placeholder="Minutes"
                    className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <input
                  type="url"
                  value={lessonVideoUrl}
                  onChange={(e) => setLessonVideoUrl(e.target.value)}
                  placeholder="Video embed URL (https://www.youtube.com/embed/...)"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={lessonPdfTitle}
                  onChange={(e) => setLessonPdfTitle(e.target.value)}
                  placeholder="Study Sheet PDF title (optional)"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                <textarea
                  rows={3}
                  required
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  placeholder="Lesson written explanation..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                <textarea
                  rows={2}
                  value={lessonExample}
                  onChange={(e) => setLessonExample(e.target.value)}
                  placeholder="Practical code example..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
                >
                  Publish Lesson
                </button>
              </form>

              {/* Add Quiz & Assignment */}
              <div className="mt-6 grid gap-6 border-t border-slate-100 pt-5 md:grid-cols-2 dark:border-slate-800">
                <form onSubmit={handleCreateQuiz} className="space-y-2.5">
                  <p className="text-xs font-semibold text-violet-700 dark:text-cyan-400">
                    3. Set Module Quiz
                  </p>
                  <input
                    type="text"
                    required
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="Quiz title"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    required
                    value={quizQuestion}
                    onChange={(e) => setQuizQuestion(e.target.value)}
                    placeholder="Question prompt"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    required
                    value={quizOptA}
                    onChange={(e) => setQuizOptA(e.target.value)}
                    placeholder="Option 1"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    required
                    value={quizOptB}
                    onChange={(e) => setQuizOptB(e.target.value)}
                    placeholder="Option 2"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    required
                    value={quizOptC}
                    onChange={(e) => setQuizOptC(e.target.value)}
                    placeholder="Option 3"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  <select
                    value={quizCorrectIdx}
                    onChange={(e) => setQuizCorrectIdx(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="0">Correct: Option 1</option>
                    <option value="1">Correct: Option 2</option>
                    <option value="2">Correct: Option 3</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:text-white"
                  >
                    Save Quiz
                  </button>
                </form>

                <form onSubmit={handleCreateAssignment} className="space-y-2.5">
                  <p className="text-xs font-semibold text-violet-700 dark:text-cyan-400">
                    4. Set Module Assignment
                  </p>
                  <input
                    type="text"
                    required
                    value={assignTitle}
                    onChange={(e) => setAssignTitle(e.target.value)}
                    placeholder="Assignment title"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  <textarea
                    rows={5}
                    required
                    value={assignInstructions}
                    onChange={(e) => setAssignInstructions(e.target.value)}
                    placeholder="Assignment instructions..."
                    className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:text-white"
                  >
                    Save Assignment
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Students & Submissions Tab */}
      {tab === 'students' && overview && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0D152B]">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Registered Students ({overview.students.length})
            </h2>
            {overview.students.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                No student accounts registered yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {overview.students.map((s) => (
                  <div key={s.id} className="py-3">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {s.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {s.email} · Joined {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0D152B]">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Assignment Submissions ({overview.submissions.length})
            </h2>
            {overview.submissions.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                No assignment submissions yet.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {overview.submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-slate-200 p-4 text-xs dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {sub.studentName} ({sub.studentEmail})
                      </span>
                      <span className="font-mono uppercase">{sub.status}</span>
                    </div>
                    <p className="mt-2 text-slate-700 dark:text-slate-300">
                      {sub.submissionText}
                    </p>
                    {sub.submissionUrl && (
                      <p className="mt-1 font-mono text-violet-700 dark:text-cyan-400">
                        {sub.submissionUrl}
                      </p>
                    )}
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={reviewFeedback[sub.id] ?? sub.feedback}
                        onChange={(e) =>
                          setReviewFeedback((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        placeholder="Mentor review feedback..."
                        className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void runAction(async () => {
                            await apiRequest(`/api/admin/submissions/${sub.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({
                                status: 'reviewed',
                                feedback: reviewFeedback[sub.id] ?? sub.feedback,
                              }),
                            });
                          }, 'Submission reviewed.')
                        }
                        className="rounded-lg bg-violet-700 px-3.5 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
                      >
                        Mark Reviewed
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Certificates Tab */}
      {tab === 'certificates' && overview && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runAction(async () => {
                await apiRequest('/api/admin/certificates/issue', {
                  method: 'POST',
                  body: JSON.stringify({ userId: certStudentId, courseId: certCourseId }),
                });
              }, 'Certificate issued.');
            }}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0D152B]"
          >
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Issue Certificate Manually
            </h2>
            <select
              required
              value={certStudentId}
              onChange={(e) => setCertStudentId(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >
              <option value="">Select student...</option>
              {overview.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.email})
                </option>
              ))}
            </select>
            <select
              required
              value={certCourseId}
              onChange={(e) => setCertCourseId(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >
              <option value="">Select course...</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="h-10 w-full rounded-lg bg-violet-700 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
            >
              Issue Free Verified Certificate
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0D152B]">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Issued Certificates ({overview.certificates.length})
            </h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {overview.certificates.map((cert) => (
                <div key={cert.id} className="flex items-center justify-between gap-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {cert.studentName} · {cert.courseTitle}
                    </p>
                    <p className="font-mono text-slate-500 dark:text-slate-400">
                      {cert.certificateCode} · {cert.revoked ? 'Revoked' : 'Active'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void runAction(async () => {
                        await apiRequest(`/api/admin/certificates/${cert.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ revoked: !cert.revoked }),
                        });
                      }, cert.revoked ? 'Certificate reinstated.' : 'Certificate revoked.')
                    }
                    className="rounded border border-slate-300 px-3 py-1.5 dark:border-slate-700 dark:text-slate-200"
                  >
                    {cert.revoked ? 'Reinstate' : 'Revoke'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Announcements & Inquiries Tab */}
      {tab === 'comms' && overview && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runAction(async () => {
                await apiRequest('/api/admin/announcements', {
                  method: 'POST',
                  body: JSON.stringify({ title: annTitle, category: annCategory, body: annBody }),
                });
                setAnnTitle('');
                setAnnBody('');
              }, 'Announcement published.');
            }}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0D152B]"
          >
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Publish Academy Announcement
            </h2>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement headline"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={annCategory}
              onChange={(e) => setAnnCategory(e.target.value)}
              placeholder="Category"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
            <textarea
              rows={3}
              required
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Announcement details..."
              className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="h-10 w-full rounded-lg bg-violet-700 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
            >
              Publish Announcement
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0D152B]">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Contact Inquiries ({overview.inquiries.length})
            </h2>
            {overview.inquiries.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                No contact inquiries received yet.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {overview.inquiries.map((inq) => (
                  <div key={inq.id} className="py-3 text-xs">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {inq.name} ({inq.email}) · {inq.topic}
                    </p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
