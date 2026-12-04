import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles, Sun, Moon, GraduationCap, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { CourseCard } from '../components/CourseCard.tsx';
import { apiRequest } from '../services/api.ts';
import type { Announcement } from '../types/index.ts';

const AI_UNLOCKED_MODULES = [
  {
    num: '01',
    title: 'AI Foundation',
    summary: 'Tokens, vector embeddings, self-attention, model evaluation, and grounding against hallucinations.',
  },
  {
    num: '02',
    title: 'Generative AI Toolkit',
    summary: 'Structured system instructions, JSON schema enforcement, few-shot calibration, and multimodal workflows.',
  },
  {
    num: '03',
    title: 'AI Automation',
    summary: 'Event-driven webhooks, idempotency keys, exponential retries, and human-in-the-loop triage pipelines.',
  },
  {
    num: '04',
    title: 'AI Chatbots & AI Agents',
    summary: 'Bounded tool-calling ReAct loops, typed function declarations, rolling memory, and RAG retrieval.',
  },
  {
    num: '05',
    title: 'Live Autonomous Systems',
    summary: 'Planner-worker-verifier orchestration, audit trails, circuit breakers, and production deployment.',
  },
];

export function Home() {
  const { courses, coursesLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    apiRequest<{ announcements: Announcement[] }>('/api/announcements')
      .then((res) => setAnnouncements(res.announcements))
      .catch(() => setAnnouncements([]));
  }, []);

  const featuredCourses = courses.filter((c) => c.featured).slice(0, 4);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#080E1E]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-2">
              <span>SAIPRATAP AI INNOVATION</span>
              <span aria-hidden="true">·</span>
              <span>Open-Access Engineering Academy</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-violet-700 dark:text-cyan-400">Tuition ₹0</span>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-violet-700" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>

          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col justify-center lg:col-span-6"
            >
              <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] dark:text-white">
                Master AI Engineering, Automation &amp; Full-Stack Systems for Free
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                Build real software with structured modules, runnable code labs, interactive quizzes, SAI AI Tutor mentorship, and verifiable completion certificates—with zero subscriptions or paywalls.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/courses/ai-unlocked"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-violet-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-600 whitespace-nowrap shrink-0 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                >
                  <span>Start AI Unlocked Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-900"
                >
                  <span>Browse All 8 Tracks</span>
                </Link>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 dark:border-slate-800">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_ai_academy_1796360130558.jpg"
                    alt="SAIPRATAP AI INNOVATION engineering studio"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="flex h-full min-h-[300px] items-center justify-center bg-gradient-to-br from-[#080E1E] via-[#1B1340] to-[#0B253A] p-8">
                    <GraduationCap className="h-14 w-14 text-cyan-400" />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-column proof strip directly below hero */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-200 pt-8 lg:grid-cols-4 dark:border-slate-800">
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                ₹0
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Every course, quiz, and certificate
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                5 Modules
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Complete AI Unlocked engineering track
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                8 Tracks
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                AI, Full-Stack, React &amp; Communication
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
                90 Days
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Capstone-verified internship pathway
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Unlocked 5-Module Roadmap */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-[#0A1124]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
                Flagship Curriculum
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                AI Unlocked: Five Progressive Engineering Modules
              </h2>
            </div>
            <Link
              to="/courses/ai-unlocked"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-600 whitespace-nowrap shrink-0 dark:text-cyan-400"
            >
              <span>Open Full Syllabus</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
            {AI_UNLOCKED_MODULES.map((mod) => (
              <Link
                key={mod.num}
                to="/courses/ai-unlocked"
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-violet-400 dark:border-slate-800 dark:bg-[#0D152B] dark:hover:border-cyan-500/60"
              >
                <span className="font-mono text-xs font-semibold text-violet-700 tabular-nums dark:text-cyan-400">
                  {mod.num}. Module
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {mod.title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {mod.summary}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Course Catalog */}
      <section className="border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#080E1E]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
                Open-Access Library
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Featured Engineering &amp; AI Courses
              </h2>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 hover:text-violet-600 whitespace-nowrap shrink-0 dark:text-cyan-400"
            >
              <span>View All Courses</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {coursesLoading ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SAI AI Tutor & Verified Certificates Split */}
      <section className="border-b border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-[#0A1124]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D152B]">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-cyan-400">
                <Sparkles className="h-4 w-4" />
                <span>Interactive Study Companion</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
                SAI AI Tutor for Concepts, Code &amp; Spoken English
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Get step-by-step explanations, debug TypeScript or Python errors, refine system prompts, generate custom practice quizzes, and rehearse technical interview English.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-violet-700 dark:text-cyan-400 shrink-0" />
                  <span>Topic breakdowns &amp; practical code reviews</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-violet-700 dark:text-cyan-400 shrink-0" />
                  <span>Prompt engineering &amp; JSON schema guidance</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-violet-700 dark:text-cyan-400 shrink-0" />
                  <span>On-demand 3-question practice quiz generator</span>
                </li>
              </ul>
              <Link
                to="/ai-tutor"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-600 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                <span>Open SAI AI Tutor</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D152B]">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-cyan-400">
                <ShieldCheck className="h-4 w-4" />
                <span>Public Credential Registry</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
                Free PDF Certificates with Instant Public Verification
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Complete published lessons and pass module assessments to unlock an official downloadable PDF certificate carrying a unique verification ID anyone can check online.
              </p>
              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Latest Academy Announcements
                </p>
                {announcements.slice(0, 2).map((ann) => (
                  <div key={ann.id} className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-900 dark:text-white">{ann.title}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{ann.body}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/verify"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <span>Verify a Certificate</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                >
                  <span>Create Free Student Account</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
