import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Download, Search, ShieldAlert } from 'lucide-react';
import { apiRequest } from '../services/api.ts';
import { downloadCertificatePdf } from '../services/certificates.ts';
import type { Certificate } from '../types/index.ts';

export function VerifyCertificate() {
  const { code: routeCode } = useParams<{ code?: string }>();
  const [codeInput, setCodeInput] = useState(routeCode || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    valid: boolean;
    certificate?: Certificate;
    error?: string;
  } | null>(null);

  const verifyCode = async (targetCode: string) => {
    const clean = targetCode.trim();
    if (!clean) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await apiRequest<{ valid: boolean; certificate: Certificate }>(
        `/api/certificates/verify/${encodeURIComponent(clean)}`
      );
      setResult(res);
    } catch (err: unknown) {
      setResult({
        valid: false,
        error: err instanceof Error ? err.message : 'Verification failed.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (routeCode) {
      void verifyCode(routeCode);
    }
  }, [routeCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void verifyCode(codeInput);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold tracking-wide text-violet-700 dark:text-cyan-400">
        Public Credential Registry
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
        Verify a SAIPRATAP AI INNOVATION Certificate
      </h1>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
        Enter the unique verification code printed on any student’s PDF certificate (for example, <span className="font-mono">SAI-2026-XXXXXX</span>).
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            required
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Enter certificate ID (e.g. SAI-2026-A1B2C3)"
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 font-mono text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:border-cyan-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="h-11 rounded-lg bg-violet-700 px-6 text-sm font-semibold text-white hover:bg-violet-600 disabled:opacity-60 whitespace-nowrap dark:bg-cyan-500 dark:text-slate-950"
        >
          {loading ? 'Checking...' : 'Verify Credential'}
        </button>
      </form>

      {result && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0D152B]">
          {result.certificate ? (
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold">
                {result.valid ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Valid Verified Credential
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-5 w-5 text-red-500" />
                    <span className="text-red-600 dark:text-red-400">
                      Certificate Revoked by Issuer
                    </span>
                  </>
                )}
              </div>

              <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2 dark:border-slate-800">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Recipient</dt>
                  <dd className="mt-1 font-display font-semibold text-slate-900 dark:text-white">
                    {result.certificate.studentName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Verification ID</dt>
                  <dd className="mt-1 font-mono text-slate-900 dark:text-white">
                    {result.certificate.certificateCode}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Program Completed</dt>
                  <dd className="mt-1 font-medium text-slate-900 dark:text-white">
                    {result.certificate.courseTitle}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Issue Date</dt>
                  <dd className="mt-1 text-slate-900 dark:text-white">
                    {new Date(result.certificate.issuedAt).toLocaleDateString()}
                  </dd>
                </div>
              </dl>

              {result.valid && (
                <button
                  type="button"
                  onClick={() => downloadCertificatePdf(result.certificate!)}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Verified PDF Copy</span>
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <span>{result.error || 'Certificate not found.'}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
