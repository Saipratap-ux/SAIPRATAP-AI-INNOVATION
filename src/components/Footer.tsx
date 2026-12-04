import { Link } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.tsx';

export function Footer() {
  const { theme, toggleTheme } = useTheme();

  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#060B18] dark:text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              SAIPRATAP AI INNOVATION
            </p>
            <p className="mt-3 text-sm leading-relaxed">
              Open-access AI engineering, automation, full-stack software, and communication academy. All courses, labs, assessments, and verified certificates remain ₹0 free.
            </p>
            <button
              type="button"
              onClick={toggleTheme}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Switch to Light Theme</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-violet-700" />
                  <span>Switch to Dark Theme</span>
                </>
              )}
            </button>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Curriculum Tracks
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/courses/ai-unlocked" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  AI Unlocked (5 Modules)
                </Link>
              </li>
              <li>
                <Link to="/courses/ai-automation" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  AI Automation
                </Link>
              </li>
              <li>
                <Link to="/courses/ai-agents" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  AI Agents
                </Link>
              </li>
              <li>
                <Link to="/courses/fullstack-development" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  Full-Stack Engineering
                </Link>
              </li>
              <li>
                <Link to="/courses/spoken-english" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  Spoken English
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Programs & Showcase
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/bootcamp" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  AI Engineering Bootcamp
                </Link>
              </li>
              <li>
                <Link to="/internship" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  90-Day Internship
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  Student Projects
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  About Academy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  Contact & FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Portals & Credentials
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/dashboard" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/certificates" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  My Certificates
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  Certificate Verification
                </Link>
              </li>
              <li>
                <Link to="/ai-tutor" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  SAI AI Tutor
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-violet-700 dark:hover:text-cyan-400">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs sm:flex-row sm:items-center dark:border-slate-800">
          <p>© {new Date().getFullYear()} SAIPRATAP AI INNOVATION. All educational tracks are ₹0 open access.</p>
          <p className="font-mono tabular-nums">No Paywalls · Verified Certificates · Open Curriculum</p>
        </div>
      </div>
    </footer>
  );
}
