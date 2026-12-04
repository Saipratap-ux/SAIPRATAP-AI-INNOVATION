import React, { useState } from 'react';
import { BookOpen, ClipboardList, Send, Sparkles } from 'lucide-react';
import { apiRequest } from '../services/api.ts';

type TutorMode = 'topic' | 'coding' | 'prompting' | 'english' | 'project';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface GeneratedQuiz {
  topic: string;
  questions: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

const OFFLINE_STUDY_CARDS = [
  {
    title: 'Tokens & Context Budgets',
    detail: '1 token ≈ 4 English characters. Keep system instructions concise and supply grounded context snippets rather than dumping unindexed prose.',
  },
  {
    title: 'Structured JSON Outputs',
    detail: 'Use responseMimeType: "application/json" with a typed responseSchema so UI parsers receive predictable fields.',
  },
  {
    title: 'Idempotent Webhooks & Retries',
    detail: 'Deduplicate incoming events by unique eventId and apply exponential backoff for transient 429/503 API errors.',
  },
  {
    title: '60-Second Technical Pitch',
    detail: 'Explain your project clearly in 4 steps: Problem solved -> Architecture mechanism -> Measurable result -> Next trade-off.',
  },
];

export function AiTutor() {
  const [activeTab, setActiveTab] = useState<'chat' | 'quiz' | 'notes'>('chat');
  const [mode, setMode] = useState<TutorMode>('topic');
  const [topic, setTopic] = useState('AI Unlocked · Module 1–5');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  // Quiz generator state
  const [quizTopic, setQuizTopic] = useState('Vector Embeddings & RAG');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [generatedQuiz, setGeneratedQuiz] = useState<GeneratedQuiz | null>(null);
  const [quizSelections, setQuizSelections] = useState<Record<number, number>>({});
  const [quizChecked, setQuizChecked] = useState(false);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);

  const modes: { id: TutorMode; label: string }[] = [
    { id: 'topic', label: 'Topic Explanation' },
    { id: 'coding', label: 'Code & Debugging' },
    { id: 'prompting', label: 'Prompt Engineering' },
    { id: 'english', label: 'Spoken English' },
    { id: 'project', label: 'Project Guidance' },
  ];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const userMsg = prompt.trim();
    setError('');
    setPrompt('');
    const nextHistory = [...messages, { role: 'user' as const, content: userMsg }];
    setMessages(nextHistory);
    setSending(true);
    try {
      const res = await apiRequest<{ reply: string }>('/api/ai/tutor', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          topic,
          prompt: userMsg,
          history: nextHistory.slice(-6),
        }),
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach SAI AI Tutor.');
    } finally {
      setSending(false);
    }
  };

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setGeneratingQuiz(true);
    setQuizSelections({});
    setQuizChecked(false);
    try {
      const res = await apiRequest<GeneratedQuiz>('/api/ai/quiz', {
        method: 'POST',
        body: JSON.stringify({ topic: quizTopic, difficulty }),
      });
      setGeneratedQuiz(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate practice quiz.');
    } finally {
      setGeneratingQuiz(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
            Interactive Learning Assistant
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-slate-900 dark:text-white">
            SAI AI Tutor
          </h1>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'chat'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-violet-700 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Tutor Chat</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quiz')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'quiz'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-violet-700 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>Quiz Generator</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'notes'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-violet-700 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Reference Notes</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setActiveTab('notes')}
            className="rounded-md bg-amber-900 px-3 py-1.5 font-semibold text-white dark:bg-amber-400 dark:text-slate-950"
          >
            Open Built-In Reference Notes
          </button>
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-[#0D152B]">
            <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Tutor Mode
            </p>
            <div className="space-y-1.5">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`flex w-full items-center rounded-lg px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                    mode === m.id
                      ? 'bg-violet-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Focus Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white lg:col-span-8 dark:border-slate-800 dark:bg-[#0D152B]">
            <div className="flex-1 space-y-4 p-6 min-h-[360px] max-h-[520px] overflow-y-auto">
              {messages.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    Ask SAI AI Tutor Anything
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Try: &ldquo;Explain self-attention in plain language&rdquo; or &ldquo;Review my interview introduction.&rdquo;
                  </p>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'ml-auto max-w-xl bg-violet-700 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'mr-auto max-w-2xl border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                    }`}
                  >
                    {msg.content}
                  </div>
                ))
              )}
              {sending && (
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Thinking through your question...
                </div>
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="flex gap-3 border-t border-slate-200 p-4 dark:border-slate-800"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask a question, paste code to debug, or practice English..."
                className="h-11 flex-1 rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-violet-700 px-5 text-xs font-semibold text-white hover:bg-violet-600 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'quiz' && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]">
          <form onSubmit={handleGenerateQuiz} className="grid gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-6">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Practice Topic
              </label>
              <input
                type="text"
                required
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={generatingQuiz}
                className="h-11 w-full rounded-lg bg-violet-700 px-4 text-xs font-semibold text-white hover:bg-violet-600 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950"
              >
                {generatingQuiz ? 'Generating...' : 'Generate 3 Questions'}
              </button>
            </div>
          </form>

          {generatedQuiz && (
            <div className="mt-8 space-y-5">
              {generatedQuiz.questions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className="rounded-xl border border-slate-200 p-5 dark:border-slate-800"
                >
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {qIdx + 1}. {q.prompt}
                  </p>
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt, optIdx) => (
                      <label
                        key={optIdx}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300"
                      >
                        <input
                          type="radio"
                          name={`aiq-${qIdx}`}
                          checked={quizSelections[qIdx] === optIdx}
                          onChange={() =>
                            setQuizSelections((prev) => ({ ...prev, [qIdx]: optIdx }))
                          }
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                  {quizChecked && (
                    <p
                      className={`mt-3 text-xs font-medium ${
                        quizSelections[qIdx] === q.correctIndex
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {quizSelections[qIdx] === q.correctIndex ? 'Correct: ' : 'Answer: '}
                      {q.explanation}
                    </p>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setQuizChecked(true)}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white dark:bg-white dark:text-slate-950"
              >
                Check Answers
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {OFFLINE_STUDY_CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]"
            >
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                {card.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {card.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
