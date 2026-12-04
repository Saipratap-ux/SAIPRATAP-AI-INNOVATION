import React, { useState } from 'react';
import { CheckCircle2, ChevronDown } from 'lucide-react';
import { apiRequest } from '../services/api.ts';

const FAQS = [
  {
    q: 'Are all courses and certificates genuinely ₹0 free?',
    a: 'Yes. Every published module, quiz, assignment review, and PDF certificate at SAIPRATAP AI INNOVATION is completely free with no compulsory subscriptions.',
  },
  {
    q: 'How do I earn and verify a completion certificate?',
    a: 'Create a free student account, complete all published lessons in a course, pass each module quiz with 70%+, and claim your PDF certificate inside your dashboard. Anyone can verify the certificate code at /verify.',
  },
  {
    q: 'Why do some advanced courses show lessons marked "in authoring"?',
    a: 'We never pretend incomplete syllabi are finished lessons. AI Unlocked (all 5 modules) is 100% published and ready, while secondary tracks clearly label upcoming lessons awaiting full video and lab writeups.',
  },
  {
    q: 'How do I configure SAI AI Tutor if I host my own copy?',
    a: 'Add your GEMINI_API_KEY in Settings -> Secrets on the server. The key stays strictly on the backend and is never exposed in browser code.',
  },
];

export function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Course Guidance');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedMsg('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, topic, message }),
      });
      setSubmittedMsg(res.message);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
            Contact &amp; Student Support
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Get in Touch with the Academy
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Questions about AI Unlocked, the 90-Day Internship, certificate verification, or mentorship? Send a message directly to the admin inbox.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]"
          >
            {error && (
              <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}
            {submittedMsg && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{submittedMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-500"
              >
                <option value="Course Guidance">Course Guidance</option>
                <option value="AI Bootcamp">AI Bootcamp</option>
                <option value="90-Day Internship">90-Day Internship</option>
                <option value="Certificate Verification">Certificate Verification</option>
                <option value="Technical Support">Technical Support</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Message
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help?"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-lg bg-violet-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-violet-600 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              {submitting ? 'Sending Message...' : 'Send Message'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
            Frequently Asked Questions
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Platform &amp; Enrollment Answers
          </h2>

          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0D152B]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left font-display text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
