import { motion } from 'framer-motion';
import { CheckCircle2, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { AuthSessionBar } from '@/components/AuthSessionBar';
import { encodeBasicAuth } from '@/services/api';
import type { BasicAuthCredentials } from '@/types/user';

interface AuthSecurityViewProps {
  credentials: BasicAuthCredentials;
  authStatus: 'authenticated' | 'unauthorized' | 'checking';
  authError: string | null;
  onApplyCredentials: (creds: BasicAuthCredentials) => void;
  onTestInvalidAuth: () => void;
  onResetDefault: () => void;
}

const ENDPOINT_SECURITY_MATRIX = [
  {
    route: 'GET /api/health',
    protection: 'Public',
    description: 'Exposes active storage mode (MongoDB vs In-Memory Fallback) and user count.',
  },
  {
    route: 'GET /api/users',
    protection: 'Basic Auth',
    description: 'Lists users with optional ?search=, ?role=, and ?status= query filters.',
  },
  {
    route: 'POST /api/users',
    protection: 'Basic Auth',
    description: 'Creates user with schema validation and 409 duplicate email enforcement.',
  },
  {
    route: 'GET /api/users/:id',
    protection: 'Basic Auth',
    description: 'Fetches a single user record by ID (returns 404 if not found).',
  },
  {
    route: 'PUT /api/users/:id',
    protection: 'Basic Auth',
    description: 'Updates name, email, role, department, status, or phone.',
  },
  {
    route: 'DELETE /api/users/:id',
    protection: 'Basic Auth',
    description: 'Deletes a user record permanently by ID.',
  },
];

export function AuthSecurityView({
  credentials,
  authStatus,
  authError,
  onApplyCredentials,
  onTestInvalidAuth,
  onResetDefault,
}: AuthSecurityViewProps) {
  const encodedHeader = encodeBasicAuth(credentials);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <AuthSessionBar
        credentials={credentials}
        authStatus={authStatus}
        authError={authError}
        onApplyCredentials={onApplyCredentials}
        onTestInvalidAuth={onTestInvalidAuth}
        onResetDefault={onResetDefault}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Token Diagnostics Card */}
        <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl xl:col-span-5">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3.5">
            {authStatus === 'unauthorized' ? (
              <ShieldAlert className="h-5 w-5 text-rose-400" />
            ) : (
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            )}
            <div>
              <h2 className="text-sm font-semibold text-white">Active Authorization Diagnostics</h2>
              <p className="text-xs text-zinc-400">
                Real-time header sent on every <code>/api/users</code> request
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-xl border border-white/10 bg-black/35 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Computed Header
              </p>
              <code className="mt-1 block break-all font-mono text-cyan-300">
                Authorization: {encodedHeader}
              </code>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-black/35 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Decoded User
                </p>
                <p className="mt-1 font-mono text-zinc-100">{credentials.username || '—'}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/35 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Default Env Keys
                </p>
                <p className="mt-1 font-mono text-zinc-300">BASIC_AUTH_USER / PASS</p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/35 p-3 text-zinc-300">
              <p className="font-medium text-white">Middleware Behavior (server/middleware/auth.js)</p>
              <p className="mt-1 leading-relaxed text-zinc-400">
                Validates Base64 credentials using timing-safe SHA-256 comparison. Missing,
                malformed, or invalid credentials immediately return HTTP{' '}
                <code className="text-rose-300">401 Unauthorized</code> with a structured JSON error.
              </p>
            </div>
          </div>
        </section>

        {/* Endpoint Protection Matrix */}
        <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl xl:col-span-7">
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
            <div>
              <h2 className="text-sm font-semibold text-white">Endpoint Security Matrix</h2>
              <p className="text-xs text-zinc-400">
                Access policies enforced across backend Express routes
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300">
              6 Routes
            </span>
          </div>

          <div className="mt-4 divide-y divide-white/[0.06]">
            {ENDPOINT_SECURITY_MATRIX.map((row) => (
              <div
                key={row.route}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <code className="font-mono text-xs font-semibold text-white">{row.route}</code>
                  <p className="mt-0.5 text-xs text-zinc-400">{row.description}</p>
                </div>
                {row.protection === 'Public' ? (
                  <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 sm:self-center">
                    <CheckCircle2 className="h-3 w-3" />
                    Public
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-medium text-indigo-200 sm:self-center">
                    <Lock className="h-3 w-3" />
                    Basic Auth
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
