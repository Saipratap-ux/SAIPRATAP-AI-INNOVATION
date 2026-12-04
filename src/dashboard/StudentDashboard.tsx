import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, LogOut, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { apiRequest } from '../services/api.ts';

export function StudentDashboard() {
  const { user, courses, studentState, logout, refreshAuth } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const enrolledCourses = courses.filter((c) =>
    studentState.enrollments.some((e) => e.courseId === c.id)
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      await apiRequest('/api/profile', {
        method: 'PATCH',
        body: JSON.stringify({ fullName, bio }),
      });
      await refreshAuth();
      setProfileMsg('Profile saved.');
    } catch (err: unknown) {
      setProfileMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-violet-700 dark:text-cyan-400">
            Student Learning Workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.fullName}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/my-courses"
            className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            My Courses
          </Link>
          <Link
            to="/certificates"
            className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            Certificates
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="rounded-lg bg-violet-700 px-3.5 py-2 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
            >
              Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D152B]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Enrolled Courses</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {studentState.enrollments.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D152B]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed Lessons</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {studentState.progress.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D152B]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Quizzes Passed</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {studentState.quizAttempts.filter((q) => q.passed).length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0D152B]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Certificates Earned</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums dark:text-white">
            {studentState.certificates.filter((c) => !c.revoked).length}
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Continue Learning */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Continue Learning
            </h2>
            <Link
              to="/courses"
              className="text-xs font-semibold text-violet-700 dark:text-cyan-400"
            >
              Browse Catalog
            </Link>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#0D152B]">
              <BookOpen className="h-8 w-8 text-violet-700 dark:text-cyan-400" />
              <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-white">
                Start AI Unlocked (₹0 Free)
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                You have not enrolled in a course yet. Begin Module 1 of AI Unlocked to track your lessons, take module quizzes, and unlock your verified certificate.
              </p>
              <Link
                to="/courses/ai-unlocked"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-xs font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
              >
                <span>Open AI Unlocked</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {enrolledCourses.map((c) => {
                const total = c.modules
                  .flatMap((m) => m.lessons)
                  .filter((l) => l.contentStatus === 'complete').length;
                const done = studentState.progress.filter((p) => p.courseId === c.id).length;
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0D152B]"
                  >
                    <div className="flex-1">
                      <p className="font-mono text-xs text-violet-700 dark:text-cyan-400">
                        {c.category} · {pct}% Complete
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {c.title}
                      </h3>
                      <div className="mt-3 h-2 w-full max-w-sm overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full bg-violet-700 dark:bg-cyan-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <Link
                      to={`/courses/${c.slug}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-600 whitespace-nowrap shrink-0 dark:bg-cyan-500 dark:text-slate-950"
                    >
                      <span>Resume Course</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Shortcuts */}
          <div className="grid gap-4 pt-2 sm:grid-cols-2">
            <Link
              to="/ai-tutor"
              className="rounded-xl border border-slate-200 bg-white p-5 hover:border-violet-400 dark:border-slate-800 dark:bg-[#0D152B] dark:hover:border-cyan-500/60"
            >
              <Sparkles className="h-5 w-5 text-violet-700 dark:text-cyan-400" />
              <p className="mt-2 font-display text-sm font-semibold text-slate-900 dark:text-white">
                Practice with SAI AI Tutor
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Debug code, ask concept questions, or rehearse spoken English.
              </p>
            </Link>
            <Link
              to="/certificates"
              className="rounded-xl border border-slate-200 bg-white p-5 hover:border-violet-400 dark:border-slate-800 dark:bg-[#0D152B] dark:hover:border-cyan-500/60"
            >
              <Award className="h-5 w-5 text-violet-700 dark:text-cyan-400" />
              <p className="mt-2 font-display text-sm font-semibold text-slate-900 dark:text-white">
                Manage Certificates
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Claim and download official PDF completion certificates.
              </p>
            </Link>
          </div>
        </div>

        {/* Profile Card */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-700 dark:text-cyan-400">
              <UserCheck className="h-4 w-4" />
              <span>Student Profile</span>
            </div>
            <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Full Name (Printed on Certificates)
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Learning Goal / Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Building AI automation and full-stack apps..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
              {profileMsg && (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {profileMsg}
                </p>
              )}
              <button
                type="submit"
                disabled={savingProfile}
                className="h-10 w-full rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
