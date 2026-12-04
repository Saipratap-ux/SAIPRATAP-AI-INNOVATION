import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Download, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { apiRequest } from '../services/api.ts';
import { downloadCertificatePdf } from '../services/certificates.ts';
import type { Certificate } from '../types/index.ts';

export function MyCertificates() {
  const { courses, studentState, refreshStudentState } = useAuth();
  const [error, setError] = useState('');
  const [claimingId, setClaimingId] = useState('');

  const handleClaim = async (courseId: string) => {
    setError('');
    setClaimingId(courseId);
    try {
      const res = await apiRequest<{ certificate: Certificate }>('/api/certificates/claim', {
        method: 'POST',
        body: JSON.stringify({ courseId }),
      });
      await refreshStudentState();
      downloadCertificatePdf(res.certificate);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to claim certificate yet.');
    } finally {
      setClaimingId('');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold text-violet-700 dark:text-cyan-400">
        Verified Credentials · ₹0 Fee
      </p>
      <h1 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
        My Certificates
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Download official PDF certificates and share your public verification code.
      </p>

      {error && (
        <div className="mt-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      {studentState.certificates.length > 0 && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {studentState.certificates.map((cert) => (
            <div
              key={cert.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]"
            >
              <div className="flex items-center justify-between">
                <Award className="h-6 w-6 text-violet-700 dark:text-cyan-400" />
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {cert.certificateCode}
                </span>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                {cert.courseTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Issued to {cert.studentName} on {new Date(cert.issuedAt).toLocaleDateString()}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => downloadCertificatePdf(cert)}
                  className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-600 dark:bg-cyan-500 dark:text-slate-950"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
                </button>
                <Link
                  to={`/verify/${cert.certificateCode}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Verify Link</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          Eligible Courses
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Complete all published lessons and pass module quizzes (70%+) to claim a free certificate.
        </p>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {courses.map((c) => {
            const already = studentState.certificates.find((cert) => cert.courseId === c.id);
            return (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{c.category}</p>
                </div>
                {already ? (
                  <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                    Issued ({already.certificateCode})
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={claimingId === c.id}
                    onClick={() => handleClaim(c.id)}
                    className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {claimingId === c.id ? 'Checking...' : 'Check & Claim'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
