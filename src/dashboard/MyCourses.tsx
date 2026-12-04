import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { CourseCard } from '../components/CourseCard.tsx';

export function MyCourses() {
  const { courses, studentState } = useAuth();
  const enrolledIds = new Set(studentState.enrollments.map((e) => e.courseId));
  const enrolled = courses.filter((c) => enrolledIds.has(c.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-violet-700 dark:text-cyan-400">
            Student Workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            My Enrolled Courses
          </h1>
        </div>
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-cyan-400"
        >
          <span>Explore More Courses</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {enrolled.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0D152B]">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No Courses Enrolled Yet
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            All 8 academy tracks are ₹0 free. Start with AI Unlocked.
          </p>
          <Link
            to="/courses/ai-unlocked"
            className="mt-5 inline-block rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
          >
            Enroll in AI Unlocked
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {enrolled.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      )}
    </div>
  );
}
