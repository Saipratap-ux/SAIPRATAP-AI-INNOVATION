import { useState } from 'react';
import { MonitorPlay, FileText, Play } from 'lucide-react';

interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  summaryPoints: string[];
  durationMinutes: number;
}

function getSafeEmbedUrl(url: string): string | null {
  if (!url.trim()) return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    // Normalize youtube.com/watch?v= or youtu.be/ to embed URL
    if (parsed.hostname.includes('youtube.com') && parsed.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}`;
    }
    if (parsed.hostname === 'youtu.be' && parsed.pathname.length > 1) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function VideoPlayer({ videoUrl, title, summaryPoints, durationMinutes }: VideoPlayerProps) {
  const safeEmbed = getSafeEmbedUrl(videoUrl);
  const [mode, setMode] = useState<'video' | 'walkthrough'>(safeEmbed ? 'video' : 'walkthrough');
  const [activeSlide, setActiveSlide] = useState(0);

  const slides =
    summaryPoints.length > 0
      ? summaryPoints
      : [
          `Core concepts covered in "${title}" (${durationMinutes} min session).`,
          'Inspect the practical engineering code below and run through the module quiz.',
        ];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0B1226] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <Play className="h-3.5 w-3.5 text-cyan-400" />
          <span className="truncate max-w-md">{title}</span>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1">
          {safeEmbed && (
            <button
              type="button"
              onClick={() => setMode('video')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === 'video'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MonitorPlay className="h-3.5 w-3.5" />
              <span>Video Lecture</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode('walkthrough')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'walkthrough'
                ? 'bg-cyan-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Interactive Deck</span>
          </button>
        </div>
      </div>

      {mode === 'video' && safeEmbed ? (
        <div className="aspect-video w-full bg-black">
          <iframe
            src={safeEmbed}
            title={title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="flex aspect-video w-full flex-col justify-between bg-gradient-to-br from-[#080E1E] via-[#131836] to-[#081A2D] p-6 sm:p-8">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono">
              Slide {activeSlide + 1} / {slides.length}
            </span>
            <span className="font-mono tabular-nums">{durationMinutes} min study unit</span>
          </div>

          <div className="my-auto max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-cyan-400">
              Key Concept Breakdown
            </p>
            <p className="mt-3 font-display text-lg font-semibold leading-relaxed text-white sm:text-2xl">
              {slides[activeSlide]}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev > 0 ? prev - 1 : slides.length - 1))}
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Previous Point
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
              className="rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 whitespace-nowrap shrink-0"
            >
              Next Point
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
