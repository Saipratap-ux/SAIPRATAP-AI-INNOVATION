import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function About() {
  const pillars = [
    {
      num: '01',
      title: 'Zero-Cost Engineering Access',
      body: 'Every course, study sheet, quiz, and completion certificate at SAIPRATAP AI INNOVATION is priced at ₹0 with no hidden subscriptions or locked assessments.',
    },
    {
      num: '02',
      title: 'Systems Over Hype',
      body: 'Instead of shallow prompt lists, learners study tokens, schemas, webhooks, validation boundaries, verification loops, and real full-stack architecture.',
    },
    {
      num: '03',
      title: 'Transparent Curriculum Status',
      body: 'Published lessons include full explanations, runnable code examples, and study sheets. Lessons still being authored are explicitly marked.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
        About SAIPRATAP AI INNOVATION
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
        Practical AI &amp; Software Education Built for Everyone
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        SAIPRATAP AI INNOVATION exists to remove financial barriers to rigorous artificial intelligence and software engineering education. Our platform combines structured self-paced modules, interactive assessments, AI-guided study, and project-based internship pathways.
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {pillars.map((p) => (
          <div
            key={p.num}
            className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]"
          >
            <span className="font-mono text-xs font-semibold text-violet-700 dark:text-cyan-400">
              {p.num}.
            </span>
            <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-white">
              {p.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {p.body}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-8 dark:border-slate-800 dark:bg-[#0D152B]">
        <div className="flex-1 min-w-[240px]">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Ready to start learning?
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Begin with Module 1 of AI Unlocked or explore our 90-Day Internship requirements.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/courses/ai-unlocked"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-600 dark:bg-cyan-500 dark:text-slate-950"
          >
            <span>Start AI Unlocked</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/internship"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <span>90-Day Internship</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
