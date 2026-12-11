import { motion } from 'framer-motion';
import { Download, FileJson, Play, Terminal } from 'lucide-react';
import type { HealthStatus } from '@/types/user';

interface ApiPostmanViewProps {
  health: HealthStatus | null;
  onRunHealthCheck: () => void;
  onOpenConsole: () => void;
}

const API_ENDPOINTS = [
  {
    method: 'GET',
    path: '/api/health',
    auth: 'None',
    summary: 'Inspect storage mode (MongoDB vs In-Memory Fallback) and user count',
  },
  {
    method: 'GET',
    path: '/api/users?search=&role=&status=',
    auth: 'Basic Auth',
    summary: 'List all users with optional search, role, and status filters',
  },
  {
    method: 'POST',
    path: '/api/users',
    auth: 'Basic Auth',
    summary: 'Create user with Mongoose/in-memory validation & 409 duplicate check',
  },
  {
    method: 'GET',
    path: '/api/users/:id',
    auth: 'Basic Auth',
    summary: 'Fetch single user details by ID (returns 404 if missing)',
  },
  {
    method: 'PUT',
    path: '/api/users/:id',
    auth: 'Basic Auth',
    summary: 'Update name, email, role, department, status, or phone',
  },
  {
    method: 'DELETE',
    path: '/api/users/:id',
    auth: 'Basic Auth',
    summary: 'Delete user account by ID',
  },
] as const;

const METHOD_BADGES: Record<string, string> = {
  GET: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300',
  POST: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
  PUT: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
  DELETE: 'border-rose-400/30 bg-rose-500/15 text-rose-300',
};

export function ApiPostmanView({
  health,
  onRunHealthCheck,
  onOpenConsole,
}: ApiPostmanViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Postman Collection Hero Card */}
      <section className="rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/10 via-white/[0.04] to-cyan-500/10 p-5 backdrop-blur-xl sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/35 bg-indigo-500/20 text-indigo-200">
              <FileJson className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Postman Collection &amp; REST Reference
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-zinc-300">
                Download the ready-to-import Postman v2.1 collection pre-configured with{' '}
                <code className="text-cyan-300">baseUrl = http://localhost:5000</code>, HTTP Basic
                Auth (<code className="text-cyan-300">admin / admin123</code>), and all 8
                health, CRUD, filter, and 401 test requests.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/User_Management.postman_collection.json"
              download="User_Management.postman_collection.json"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/40 bg-indigo-500/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500/35"
            >
              <Download className="h-4 w-4 text-indigo-200" />
              <span>Download User_Management.postman_collection.json</span>
            </a>
            <button
              type="button"
              onClick={onOpenConsole}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
            >
              <Terminal className="h-3.5 w-3.5 text-cyan-300" />
              <span>Open Live Console</span>
            </button>
          </div>
        </div>
      </section>

      {/* Endpoint Reference + Quick Health Check */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div>
            <h3 className="text-sm font-semibold text-white">REST API Endpoints</h3>
            <p className="text-xs text-zinc-400">
              Active backend mode:{' '}
              <span className="font-medium text-cyan-300">
                {health?.storageMode ?? 'Connecting...'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onRunHealthCheck}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Ping GET /api/health</span>
          </button>
        </div>

        <div className="mt-4 divide-y divide-white/[0.06]">
          {API_ENDPOINTS.map((ep) => (
            <div
              key={`${ep.method}-${ep.path}`}
              className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`w-16 shrink-0 rounded-md border px-2 py-0.5 text-center font-mono text-[11px] font-semibold ${
                    METHOD_BADGES[ep.method]
                  }`}
                >
                  {ep.method}
                </span>
                <div className="min-w-0">
                  <code className="block truncate font-mono text-xs text-white">{ep.path}</code>
                  <p className="text-xs text-zinc-400">{ep.summary}</p>
                </div>
              </div>
              <span className="shrink-0 self-start rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-300 sm:self-center">
                {ep.auth}
              </span>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
