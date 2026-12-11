import { motion } from 'framer-motion';
import { Database, HardDrive, Plus, RefreshCw, Terminal } from 'lucide-react';
import type { ActiveTab } from '@/components/SidebarNav';
import type { HealthStatus } from '@/types/user';

interface HeaderBarProps {
  activeTab: ActiveTab;
  health: HealthStatus | null;
  isLoading: boolean;
  isConsoleOpen: boolean;
  apiLogCount: number;
  onRefresh: () => void;
  onToggleConsole: () => void;
  onAddUser: () => void;
}

const TAB_SUBTITLES: Record<ActiveTab, string> = {
  directory: 'Directory Overview · Filterable CRUD Table & Live KPIs',
  auth: 'HTTP Basic Authentication · Session Tester & Route Security',
  api: 'REST Endpoint Reference · Postman Collection & Diagnostics',
};

export function HeaderBar({
  activeTab,
  health,
  isLoading,
  isConsoleOpen,
  apiLogCount,
  onRefresh,
  onToggleConsole,
  onAddUser,
}: HeaderBarProps) {
  const isMongo = health?.mongoConnected ?? false;

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 shadow-xl shadow-black/35 backdrop-blur-xl sm:px-6"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

      <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            User Management
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400 sm:text-sm">
            {TAB_SUBTITLES[activeTab]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-md lg:hidden ${
              health === null
                ? 'border-white/10 bg-white/5 text-zinc-400'
                : isMongo
                  ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-400/30 bg-amber-500/10 text-amber-200'
            }`}
          >
            {isMongo ? (
              <Database className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <HardDrive className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span>
              {health === null
                ? 'Checking...'
                : isMongo
                  ? 'MongoDB Connected'
                  : 'In-Memory Active'}
            </span>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-cyan-300' : ''}`} />
            <span>Sync</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onToggleConsole}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              isConsoleOpen
                ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200 shadow-lg shadow-cyan-500/10'
                : 'border-white/10 bg-white/[0.06] text-zinc-200 hover:border-white/20 hover:bg-white/10'
            }`}
          >
            <Terminal className="h-3.5 w-3.5 text-cyan-300" />
            <span>API Console</span>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-200">
              {apiLogCount}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onAddUser}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/10 transition hover:from-cyan-500/35 hover:to-indigo-500/35"
          >
            <Plus className="h-3.5 w-3.5 text-cyan-200" />
            <span>Add User</span>
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
