import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Send,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { VideoPlayer } from '../components/VideoPlayer.tsx';
import { apiRequest } from '../services/api.ts';
import { downloadCertificatePdf, downloadStudySheetPdf } from '../services/certificates.ts';
import type { Certificate, Course, QuizAttempt } from '../types/index.ts';

type ActiveItem =
  | { kind: 'lesson'; moduleId: string; lessonId: string }
  | { kind: 'quiz'; moduleId: string; quizId: string }
  | { kind: 'assignment'; moduleId: string; assignmentId: string };

function renderProseBlocks(markdown: string) {
  const blocks = markdown.split('\n\n').filter((b) => b.trim().length > 0);
  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (trimmed.startsWith('### ')) {
      return (
        <h4
          key={idx}
          className="mt-6 font-display text-lg font-semibold text-slate-900 dark:text-white"
        >
          {trimmed.replace(/^###\s+/, '')}
        </h4>
      );
    }
    const lines = trimmed.split('\n');
    const isList = lines.every((l) => /^(-|\d+\.)\s+/.test(l.trim()));
    if (isList) {
      return (
        <ul key={idx} className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {lines.map((line, lIdx) => (
            <li key={lIdx}>{line.trim().replace(/^(-|\d+\.)\s+/, '')}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
        {trimmed}
      </p>
    );
  });
}

export function CourseDetails() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    user,
    courses,
    studentState,
    enrollCourse,
    toggleLessonComplete,
    refreshStudentState,
  } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeItem, setActiveItem] = useState<ActiveItem | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<{
    attempt: QuizAttempt;
    feedback: { questionId: string; isCorrect: boolean; correctIndex: number; explanation: string }[];
  } | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // Assignment state
  const [submissionText, setSubmissionText] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);

  // Certificate claim state
  const [claimingCert, setClaimingCert] = useState(false);

  useEffect(() => {
    const matched = courses.find((c) => c.slug === slug || c.id === slug);
    if (matched) {
      setCourse(matched);
      setLoading(false);
      return;
    }
    setLoading(true);
    apiRequest<{ course: Course }>(`/api/courses/${slug}`)
      .then((res) => setCourse(res.course))
      .catch(() => setCourse(null))
      .finally(() => setLoading(false));
  }, [slug, courses]);

  useEffect(() => {
    if (!course) return;
    const firstMod = course.modules[0];
    const firstLesson = firstMod?.lessons[0];
    if (firstMod && firstLesson) {
      setActiveItem({ kind: 'lesson', moduleId: firstMod.id, lessonId: firstLesson.id });
    }
  }, [course?.id]);

  const completedLessonIds = useMemo(
    () => new Set(studentState.progress.map((p) => p.lessonId)),
    [studentState.progress]
  );

  const isEnrolled = useMemo(
    () => Boolean(course && studentState.enrollments.some((e) => e.courseId === course.id)),
    [course, studentState.enrollments]
  );

  const courseCert = useMemo(
    () =>
      course
        ? studentState.certificates.find((c) => c.courseId === course.id && !c.revoked)
        : undefined,
    [course, studentState.certificates]
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="mt-6 h-96 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Course Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The requested course could not be found.
        </p>
        <Link
          to="/courses"
          className="mt-6 inline-block rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
        >
          Browse All Courses
        </Link>
      </div>
    );
  }

  const allCompleteLessons = course.modules
    .flatMap((m) => m.lessons)
    .filter((l) => l.contentStatus === 'complete');
  const completedCount = allCompleteLessons.filter((l) => completedLessonIds.has(l.id)).length;
  const progressPct =
    allCompleteLessons.length > 0
      ? Math.round((completedCount / allCompleteLessons.length) * 100)
      : 0;

  const activeModule =
    course.modules.find((m) => m.id === activeItem?.moduleId) ?? course.modules[0];
  const activeLesson =
    activeItem?.kind === 'lesson'
      ? activeModule?.lessons.find((l) => l.id === activeItem.lessonId)
      : undefined;
  const activeQuiz =
    activeItem?.kind === 'quiz' && activeModule?.quiz?.id === activeItem.quizId
      ? activeModule.quiz
      : undefined;
  const activeAssignment =
    activeItem?.kind === 'assignment' && activeModule?.assignment?.id === activeItem.assignmentId
      ? activeModule.assignment
      : undefined;

  const handleEnroll = async () => {
    setErrorMessage('');
    if (!user) {
      navigate('/login', { state: { from: `/courses/${course.slug}` } });
      return;
    }
    try {
      await enrollCourse(course.id);
      setStatusMessage('Enrolled at ₹0. Your progress will now be saved automatically.');
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to enroll.');
    }
  };

  const handleToggleLesson = async (lessonId: string) => {
    setErrorMessage('');
    setStatusMessage('');
    if (!user) {
      navigate('/login', { state: { from: `/courses/${course.slug}` } });
      return;
    }
    try {
      const done = await toggleLessonComplete(course.id, lessonId);
      setStatusMessage(done ? 'Lesson marked complete.' : 'Lesson marked incomplete.');
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save progress.');
    }
  };

  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz) return;
    if (!user) {
      navigate('/login', { state: { from: `/courses/${course.slug}` } });
      return;
    }
    setErrorMessage('');
    setSubmittingQuiz(true);
    try {
      const ordered = activeQuiz.questions.map((_, idx) =>
        typeof quizAnswers[idx] === 'number' ? quizAnswers[idx] : -1
      );
      const res = await apiRequest<{
        attempt: QuizAttempt;
        feedback: {
          questionId: string;
          isCorrect: boolean;
          correctIndex: number;
          explanation: string;
        }[];
      }>(`/api/quizzes/${activeQuiz.id}/attempt`, {
        method: 'POST',
        body: JSON.stringify({ answers: ordered }),
      });
      setQuizResult(res);
      await refreshStudentState();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Quiz submission failed.');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignment) return;
    if (!user) {
      navigate('/login', { state: { from: `/courses/${course.slug}` } });
      return;
    }
    setErrorMessage('');
    setStatusMessage('');
    setSubmittingAssignment(true);
    try {
      await apiRequest(`/api/assignments/${activeAssignment.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ submissionText, submissionUrl }),
      });
      setSubmissionText('');
      setSubmissionUrl('');
      setStatusMessage('Assignment submitted successfully.');
      await refreshStudentState();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Assignment submission failed.');
    } finally {
      setSubmittingAssignment(false);
    }
  };

  const handleClaimCertificate = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/courses/${course.slug}` } });
      return;
    }
    setErrorMessage('');
    setClaimingCert(true);
    try {
      const res = await apiRequest<{ certificate: Certificate }>('/api/certificates/claim', {
        method: 'POST',
        body: JSON.stringify({ courseId: course.id }),
      });
      await refreshStudentState();
      downloadCertificatePdf(res.certificate);
      setStatusMessage(`Certificate issued: ${res.certificate.certificateCode}`);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to issue certificate yet.');
    } finally {
      setClaimingCert(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Course Header */}
      <div className="border-b border-slate-200 pb-8 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/courses" className="hover:text-violet-700 dark:hover:text-cyan-400">
            All Courses
          </Link>
          <span aria-hidden="true">/</span>
          <span>{course.category}</span>
          <span aria-hidden="true">·</span>
          <span>{course.level}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-violet-700 dark:text-cyan-400">₹0 Free</span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              {course.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {course.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {courseCert ? (
              <button
                type="button"
                onClick={() => downloadCertificatePdf(courseCert)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF Certificate</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleClaimCertificate}
                disabled={claimingCert}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-900"
              >
                <Award className="h-4 w-4 text-violet-700 dark:text-cyan-400" />
                <span>{claimingCert ? 'Checking...' : 'Claim Free Certificate'}</span>
              </button>
            )}

            {!isEnrolled && (
              <button
                type="button"
                onClick={handleEnroll}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-600 whitespace-nowrap dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                {user ? 'Enroll Free (₹0)' : 'Sign In to Save Progress'}
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-mono tabular-nums">
            Progress: {completedCount}/{allCompleteLessons.length} published lessons ({progressPct}%)
          </span>
          <div className="h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-violet-700 transition-all dark:bg-cyan-400"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {(statusMessage || errorMessage) && (
        <div className="mt-6">
          {statusMessage && (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              {statusMessage}
            </div>
          )}
          {errorMessage && (
            <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {errorMessage}
            </div>
          )}
        </div>
      )}

      {/* Main Two-Column Curriculum + Lesson Stage */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Curriculum Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          {course.modules.map((mod) => (
            <div
              key={mod.id}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D152B]"
            >
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                {mod.title}
              </h2>

              {mod.objectives.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs text-slate-500 dark:text-slate-400">
                  {mod.objectives.map((obj, i) => (
                    <li key={i}>• {obj}</li>
                  ))}
                </ul>
              )}

              <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                {mod.lessons.map((les) => {
                  const isActive =
                    activeItem?.kind === 'lesson' && activeItem.lessonId === les.id;
                  const done = completedLessonIds.has(les.id);
                  return (
                    <button
                      key={les.id}
                      type="button"
                      onClick={() => {
                        setActiveItem({ kind: 'lesson', moduleId: mod.id, lessonId: les.id });
                        setQuizResult(null);
                      }}
                      className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        isActive
                          ? 'bg-violet-50 font-semibold text-violet-900 dark:bg-cyan-500/15 dark:text-cyan-300'
                          : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <span className="flex-1">
                        {les.title}
                        <span className="mt-0.5 block font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          {les.durationMinutes} min ·{' '}
                          {les.contentStatus === 'complete' ? 'Published' : 'Needs content'}
                        </span>
                      </span>
                    </button>
                  );
                })}

                {mod.quiz && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveItem({ kind: 'quiz', moduleId: mod.id, quizId: mod.quiz!.id });
                      setQuizAnswers({});
                      setQuizResult(null);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                      activeItem?.kind === 'quiz' && activeItem.quizId === mod.quiz.id
                        ? 'bg-violet-50 font-semibold text-violet-900 dark:bg-cyan-500/15 dark:text-cyan-300'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <ClipboardCheck className="h-4 w-4 shrink-0 text-violet-600 dark:text-cyan-400" />
                    <span>{mod.quiz.title}</span>
                  </button>
                )}

                {mod.assignment && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveItem({
                        kind: 'assignment',
                        moduleId: mod.id,
                        assignmentId: mod.assignment!.id,
                      });
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                      activeItem?.kind === 'assignment' &&
                      activeItem.assignmentId === mod.assignment.id
                        ? 'bg-violet-50 font-semibold text-violet-900 dark:bg-cyan-500/15 dark:text-cyan-300'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <FileText className="h-4 w-4 shrink-0 text-violet-600 dark:text-cyan-400" />
                    <span>{mod.assignment.title}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </aside>

        {/* Active Lesson / Quiz / Assignment Viewport */}
        <div className="lg:col-span-8">
          {activeLesson && (
            <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0D152B]">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
                <div>
                  <p className="font-mono text-xs text-violet-700 dark:text-cyan-400">
                    {activeModule?.title} · {activeLesson.durationMinutes} min
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {activeLesson.title}
                  </h2>
                </div>

                {activeLesson.contentStatus === 'complete' && (
                  <button
                    type="button"
                    onClick={() => handleToggleLesson(activeLesson.id)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      completedLessonIds.has(activeLesson.id)
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'bg-violet-700 text-white hover:bg-violet-600 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {completedLessonIds.has(activeLesson.id)
                        ? 'Completed'
                        : 'Mark Lesson Complete'}
                    </span>
                  </button>
                )}
              </div>

              {activeLesson.contentStatus === 'needs_content' ? (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 dark:border-amber-800/70 dark:bg-amber-950/30">
                  <p className="font-display text-base font-semibold text-amber-900 dark:text-amber-200">
                    Lesson Currently in Authoring
                  </p>
                  <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">
                    {activeLesson.contentMarkdown}
                  </p>
                  <Link
                    to="/ai-tutor"
                    className="mt-4 inline-block rounded-lg bg-amber-900 px-4 py-2 text-xs font-semibold text-white dark:bg-amber-400 dark:text-slate-950"
                  >
                    Explore This Topic with SAI AI Tutor
                  </Link>
                </div>
              ) : (
                <>
                  <VideoPlayer
                    videoUrl={activeLesson.videoUrl}
                    title={activeLesson.title}
                    durationMinutes={activeLesson.durationMinutes}
                    summaryPoints={activeModule?.objectives ?? []}
                  />

                  <div className="pt-2">{renderProseBlocks(activeLesson.contentMarkdown)}</div>

                  {activeLesson.practicalExample && (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
                      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 text-xs text-slate-400">
                        <span className="font-mono">Practical Engineering Example</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(activeLesson.practicalExample);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1800);
                          }}
                          className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>{copied ? 'Copied' : 'Copy Code'}</span>
                        </button>
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
                        <code>{activeLesson.practicalExample}</code>
                      </pre>
                    </div>
                  )}

                  {activeLesson.resourcePdfTitle && (
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                      <div>
                        <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                          {activeLesson.resourcePdfTitle}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Downloadable PDF study reference (₹0)
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          downloadStudySheetPdf(
                            activeLesson.resourcePdfTitle,
                            activeLesson.resourcePdfContent,
                            course.title
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download Study PDF</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeQuiz && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0D152B]">
              <p className="font-mono text-xs text-violet-700 dark:text-cyan-400">
                Module Assessment · Passing Score {activeQuiz.passingScore}%
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                {activeQuiz.title}
              </h2>

              <form onSubmit={handleQuizSubmit} className="mt-6 space-y-6">
                {activeQuiz.questions.map((q, qIdx) => {
                  const fb = quizResult?.feedback.find((f) => f.questionId === q.id);
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 p-5 dark:border-slate-800"
                    >
                      <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {qIdx + 1}. {q.prompt}
                      </p>
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt, optIdx) => (
                          <label
                            key={optIdx}
                            className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
                          >
                            <input
                              type="radio"
                              name={`quiz-${q.id}`}
                              checked={quizAnswers[qIdx] === optIdx}
                              onChange={() =>
                                setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                              }
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                      {fb && (
                        <p
                          className={`mt-3 text-xs font-medium ${
                            fb.isCorrect
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {fb.isCorrect ? 'Correct: ' : 'Review: '}
                          {fb.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}

                {quizResult && (
                  <div
                    className={`rounded-xl border p-4 text-sm font-semibold ${
                      quizResult.attempt.passed
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300'
                    }`}
                  >
                    Score: {quizResult.attempt.score}% —{' '}
                    {quizResult.attempt.passed
                      ? 'Passed! Requirement met for certification.'
                      : `Requires ${activeQuiz.passingScore}% to pass. Review the explanations and try again.`}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingQuiz}
                  className="rounded-lg bg-violet-700 px-6 py-2.5 text-xs font-semibold text-white hover:bg-violet-600 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                >
                  {submittingQuiz ? 'Grading...' : 'Submit Quiz Answers'}
                </button>
              </form>
            </div>
          )}

          {activeAssignment && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#0D152B]">
              <p className="font-mono text-xs text-violet-700 dark:text-cyan-400">
                Hands-On Module Project
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 dark:text-white">
                {activeAssignment.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {activeAssignment.instructions}
              </p>

              <form onSubmit={handleAssignmentSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Project Writeup / Architecture Summary
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                    placeholder="Describe your implementation, design decisions, and test cases..."
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Repository or Live Demo URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={submissionUrl}
                    onChange={(e) => setSubmissionUrl(e.target.value)}
                    placeholder="https://github.com/username/project"
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingAssignment}
                  className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-600 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submittingAssignment ? 'Submitting...' : 'Submit Assignment'}</span>
                </button>
              </form>

              {studentState.submissions.filter((s) => s.assignmentId === activeAssignment.id)
                .length > 0 && (
                <div className="mt-8 border-t border-slate-100 pt-6 dark:border-slate-800">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Your Submissions
                  </h3>
                  <div className="mt-3 space-y-3">
                    {studentState.submissions
                      .filter((s) => s.assignmentId === activeAssignment.id)
                      .map((sub) => (
                        <div
                          key={sub.id}
                          className="rounded-lg border border-slate-200 p-4 text-xs dark:border-slate-800"
                        >
                          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                            <span className="font-mono uppercase">{sub.status}</span>
                            <span>{new Date(sub.submittedAt).toLocaleDateString()}</span>
                          </div>
                          <p className="mt-2 text-slate-700 dark:text-slate-300">
                            {sub.submissionText}
                          </p>
                          {sub.feedback && (
                            <p className="mt-2 font-medium text-violet-700 dark:text-cyan-400">
                              Mentor Feedback: {sub.feedback}
                            </p>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
