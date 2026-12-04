import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export function Internship() {
  const phases = [
    {
      phase: 'Days 1–30 · Core System Build',
      detail: 'Complete AI Unlocked Modules 1–3 and ship a typed REST API + frontend workflow with automated validation.',
    },
    {
      phase: 'Days 31–60 · Agent & Verification Sprint',
      detail: 'Build a tool-calling agent with server-side guardrails, structured evaluations, and error recovery.',
    },
    {
      phase: 'Days 61–90 · Capstone & Code Review',
      detail: 'Present your deployed project, pass final verification review, and receive your verified certificate.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
        Project-Verified Track · ₹0 Fee
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
        90-Day AI Engineering Internship
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        Designed for self-motivated learners who finish AI Unlocked and want structured real-world project milestones, architecture reviews, and portfolio verification.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {phases.map((p) => (
          <div
            key={p.phase}
            className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]"
          >
            <p className="font-mono text-xs font-semibold text-violet-700 dark:text-cyan-400">
              {p.phase}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {p.detail}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-[#0D152B]">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Eligibility Checklist
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-violet-700 dark:text-cyan-400 shrink-0" />
            <span>Create a free Student Portal account and enroll in AI Unlocked.</span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-violet-700 dark:text-cyan-400 shrink-0" />
            <span>Complete all 5 AI Unlocked modules and pass the module quizzes (70%+).</span>
          </li>
          <li className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-violet-700 dark:text-cyan-400 shrink-0" />
            <span>Submit your Module 5 Capstone Launch Proposal in the learning portal.</span>
          </li>
        </ul>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/courses/ai-unlocked"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-600 dark:bg-cyan-500 dark:text-slate-950"
          >
            <span>Start Qualifying Course</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <span>Submit Internship Question</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
