import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Code2 } from 'lucide-react';

const WEEKS = [
  { week: 'Weeks 1–2', topic: 'AI Foundations, Token Mechanics & Grounded Prompt Contracts' },
  { week: 'Weeks 3–4', topic: 'Generative Toolkits, JSON Schema Validation & API Proxies' },
  { week: 'Weeks 5–6', topic: 'Event-Driven AI Automation, Webhooks & Idempotent Retries' },
  { week: 'Weeks 7–8', topic: 'Tool-Calling Agents, Memory Management & Multi-Agent Verifiers' },
];

export function Bootcamp() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-stretch gap-10 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
            Structured Sprint · ₹0 Tuition
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            AI Engineering Bootcamp
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            An 8-week guided engineering sprint paired directly with the AI Unlocked curriculum. Every week focuses on shipping working code, completing module assessments, and presenting architecture walkthroughs.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/courses/ai-unlocked"
              className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-600 dark:bg-cyan-500 dark:text-slate-950"
            >
              <span>Join Bootcamp Curriculum</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-900"
            >
              <span>Ask Cohort Questions</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 dark:border-slate-800">
            {!imgFailed ? (
              <img
                src="/src/assets/images/bootcamp_mentorship_1796360130113.jpg"
                alt="AI Engineering Bootcamp collaborative session"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-cyan-400">
                <Code2 className="h-12 w-12" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-14">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          8-Week Sprint Schedule
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {WEEKS.map((w) => (
            <div
              key={w.week}
              className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D152B]"
            >
              <Calendar className="mt-0.5 h-5 w-5 text-violet-700 shrink-0 dark:text-cyan-400" />
              <div>
                <p className="font-mono text-xs font-semibold text-violet-700 dark:text-cyan-400">
                  {w.week}
                </p>
                <p className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {w.topic}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
