import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Terminal,
  Trash,
} from 'lucide-react';
import type { ApiLogEntry } from '@/types/user';

interface ApiConsoleDrawerProps {
  logs: ApiLogEntry[];
  isOpen: boolean;
  onToggle: () => void;
  onClear: () => void;
}

const METHOD_COLORS: Record<ApiLogEntry['method'], string> = {
  GET: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300',
  POST: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
  PUT: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
  DELETE: 'border-rose-400/30 bg-rose-500/15 text-rose-300',
};

export function ApiConsoleDrawer({
  logs,
  isOpen,
  onToggle,
  onClear,
}: ApiConsoleDrawerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeLog = logs.find((l) => l.id === selectedId) ?? logs[0] ?? null;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.25 }}
      className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/75 shadow-2xl shadow-black/50 backdrop-blur-xl"
    >
      {/* Drawer Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-5 py-3">
        <button
          type="button"
          onClick={onToggle}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">
                Live REST API &amp; Postman Console
              </span>
              {activeLog && (
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    activeLog.ok
                      ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-400/35 bg-rose-500/15 text-rose-300'
                  }`}
                >
                  Latest: {activeLog.statusCode || 'ERR'} ({activeLog.durationMs}ms)
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-400">
              Real-time HTTP method, endpoint, Basic Auth header &amp; raw JSON inspector
            </p>
          </div>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/User_Management.postman_collection.json"
            download="User_Management.postman_collection.json"
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download User_Management.postman_collection.json</span>
          </a>

          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10"
            >
              <Trash className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggle}
            aria-label={isOpen ? 'Collapse API Console' : 'Expand API Console'}
            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-200 transition hover:bg-white/10"
          >
            <span>{isOpen ? 'Collapse' : 'Expand'}</span>
            {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Drawer Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            {logs.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-zinc-400">
                No API requests captured yet. Interact with the directory to inspect live HTTP
                traffic.
              </div>
            ) : (
              <div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                {/* Left Request History */}
                <div className="max-h-80 overflow-y-auto p-3 lg:col-span-5">
                  <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Request History ({logs.length})
                  </p>
                  <div className="space-y-1.5">
                    {logs.map((entry) => {
                      const selected = activeLog?.id === entry.id;
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => setSelectedId(entry.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                            selected
                              ? 'border-cyan-400/40 bg-cyan-500/10'
                              : 'border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                METHOD_COLORS[entry.method]
                              }`}
                            >
                              {entry.method}
                            </span>
                            <span className="truncate font-mono text-xs text-zinc-200">
                              {entry.url}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                            <span
                              className={
                                entry.ok ? 'text-emerald-300' : 'text-rose-300'
                              }
                            >
                              {entry.statusCode || 'ERR'}
                            </span>
                            <span className="text-zinc-500">{entry.durationMs}ms</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Request & Response Inspector */}
                {activeLog && (
                  <div className="max-h-80 space-y-3 overflow-y-auto p-4 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${
                            METHOD_COLORS[activeLog.method]
                          }`}
                        >
                          {activeLog.method}
                        </span>
                        <code className="text-xs text-white">{activeLog.url}</code>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                          activeLog.ok
                            ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                            : 'border-rose-400/35 bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        HTTP {activeLog.statusCode} · {activeLog.durationMs}ms
                      </span>
                    </div>

                    {activeLog.authorizationHeader && (
                      <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                            Request Header
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                'auth',
                                `Authorization: ${activeLog.authorizationHeader}`
                              )
                            }
                            className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-cyan-300"
                          >
                            {copiedKey === 'auth' ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <code className="block break-all font-mono text-xs text-cyan-300">
                          Authorization: {activeLog.authorizationHeader}
                        </code>
                      </div>
                    )}

                    {activeLog.requestBody !== undefined && (
                      <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          Request JSON Payload
                        </span>
                        <pre className="overflow-x-auto font-mono text-xs text-indigo-200">
                          {JSON.stringify(activeLog.requestBody, null, 2)}
                        </pre>
                      </div>
                    )}

                    <div className="rounded-xl border border-white/10 bg-black/40 p-3">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          Raw JSON Response
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              'resp',
                              JSON.stringify(activeLog.responseBody, null, 2)
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-cyan-300"
                        >
                          {copiedKey === 'resp' ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy JSON</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="overflow-x-auto font-mono text-xs text-emerald-200">
                        {JSON.stringify(activeLog.responseBody, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
