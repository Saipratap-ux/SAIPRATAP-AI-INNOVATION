import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const PROJECTS = [
  {
    track: 'AI Unlocked · Module 1–2',
    title: 'Grounded Study-Note & Flashcard Extractor',
    description:
      'Parse raw lecture transcripts into typed JSON flashcards and self-test questions using structured schemas and server-side validation.',
    courseSlug: 'ai-unlocked',
  },
  {
    track: 'AI Automation · Module 3',
    title: 'Idempotent Student Inquiry Triage Pipeline',
    description:
      'Receive form webhooks, deduplicate events, classify urgency with JSON outputs, and queue human-approved response drafts.',
    courseSlug: 'ai-automation',
  },
  {
    track: 'AI Agents · Module 4–5',
    title: 'Planner-Worker-Verifier Syllabus Mentor',
    description:
      'Bounded tool-calling assistant that inspects completed lessons and generates an evaluated 3-day study plan.',
    courseSlug: 'ai-agents',
  },
  {
    track: 'Full-Stack Engineering',
    title: 'Cryptographic Certificate Registry & PDF Exporter',
    description:
      'End-to-end TypeScript portal issuing unique certificate codes backed by server verification and client-side PDF export.',
    courseSlug: 'fullstack-development',
  },
];

export function Projects() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
        Hands-On Portfolio Builds
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
        Applied Engineering Projects
      </h1>
      <p className="mt-3 max-w-2xl text-base text-slate-600 dark:text-slate-300">
        Every track guides you toward shipping concrete, portfolio-grade software rather than toy demos.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {PROJECTS.map((proj) => (
          <div
            key={proj.title}
            className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]"
          >
            <p className="font-mono text-xs text-violet-700 dark:text-cyan-400">{proj.track}</p>
            <h2 className="mt-2 font-display text-xl font-semibold text-slate-900 dark:text-white">
              {proj.title}
            </h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {proj.description}
            </p>
            <Link
              to={`/courses/${proj.courseSlug}`}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:text-violet-600 dark:text-cyan-400"
            >
              <span>Explore Matching Track</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
