import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { Course } from '../types/index.ts';

export function CourseCard({ course }: { course: Course }) {
  const [imgFailed, setImgFailed] = useState(false);

  const allLessons = course.modules.flatMap((m) => m.lessons);
  const completeLessons = allLessons.filter((l) => l.contentStatus === 'complete').length;
  const needsContentCount = allLessons.filter((l) => l.contentStatus === 'needs_content').length;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-violet-400 dark:border-slate-800 dark:bg-[#0D152B] dark:hover:border-cyan-500/60">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
        {!imgFailed && course.imageUrl ? (
          <img
            src={course.imageUrl}
            alt={course.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1226] via-[#1B1340] to-[#082032] p-6 text-center">
            <BookOpen className="h-9 w-9 text-cyan-400" />
            <p className="mt-3 font-display text-sm font-semibold text-white">{course.category}</p>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{course.category}</span>
          <span aria-hidden="true">·</span>
          <span>{course.level}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-medium text-violet-700 dark:text-cyan-400 tabular-nums">
            ₹0 Free
          </span>
        </div>

        <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-slate-900 dark:text-white">
          {course.title}
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {course.summary}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="tabular-nums">
            {course.modules.length} {course.modules.length === 1 ? 'Module' : 'Modules'} ·{' '}
            {completeLessons} Published {completeLessons === 1 ? 'Lesson' : 'Lessons'}
            {needsContentCount > 0 ? ` (+${needsContentCount} in authoring)` : ''}
          </span>
          <Link
            to={`/courses/${course.slug}`}
            className="inline-flex items-center gap-1.5 font-semibold text-violet-700 hover:text-violet-600 whitespace-nowrap shrink-0 dark:text-cyan-400 dark:hover:text-cyan-300"
          >
            <span>Open Course</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
