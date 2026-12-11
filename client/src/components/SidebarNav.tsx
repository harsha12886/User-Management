import { motion } from 'framer-motion';
import {
  Database,
  FileCode2,
  HardDrive,
  KeyRound,
  ShieldCheck,
  Terminal,
  Users,
} from 'lucide-react';
import type { HealthStatus } from '@/types/user';

export type ActiveTab = 'directory' | 'auth' | 'api';

interface SidebarNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  health: HealthStatus | null;
  authStatus: 'authenticated' | 'unauthorized' | 'checking';
  userCount: number;
  apiLogCount: number;
  onToggleConsole: () => void;
}

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  description: string;
  icon: typeof Users;
}> = [
  {
    id: 'directory',
    label: 'User Directory',
    description: 'KPIs & CRUD records',
    icon: Users,
  },
  {
    id: 'auth',
    label: 'Auth & Security',
    description: 'Basic Auth & 401 test',
    icon: KeyRound,
  },
  {
    id: 'api',
    label: 'API & Postman',
    description: 'Endpoints & collection',
    icon: FileCode2,
  },
];

export function SidebarNav({
  activeTab,
  onSelectTab,
  health,
  authStatus,
  userCount,
  apiLogCount,
  onToggleConsole,
}: SidebarNavProps) {
  const isMongo = health?.mongoConnected ?? false;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.035] p-4 shadow-2xl shadow-black/40 backdrop-blur-xl lg:sticky lg:top-6 lg:flex lg:h-[calc(100vh-3rem)]">
        <div className="space-y-6">
          {/* Brand Emblem */}
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-cyan-500/25 via-indigo-500/20 to-teal-500/20 shadow-inner shadow-cyan-400/20">
              <ShieldCheck className="h-5 w-5 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-white">
                User Management
              </p>
              <p className="truncate text-[11px] text-zinc-400">Admin Console</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Workspace Sections" className="space-y-1.5">
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Workspace
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    isActive
                      ? 'bg-cyan-500/15 text-white ring-1 ring-cyan-400/35'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-indicator"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-cyan-400"
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-cyan-300' : 'text-zinc-500 group-hover:text-zinc-300'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold">{item.label}</span>
                      {item.id === 'directory' && (
                        <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-200">
                          {userCount}
                        </span>
                      )}
                      {item.id === 'auth' && (
                        <span
                          className={`h-2 w-2 rounded-full ${
                            authStatus === 'unauthorized' ? 'bg-rose-400' : 'bg-emerald-400'
                          }`}
                        />
                      )}
                    </div>
                    <p className="truncate text-[11px] text-zinc-500">{item.description}</p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Status */}
        <div className="space-y-2.5 border-t border-white/10 pt-4">
          <div className="rounded-xl border border-white/10 bg-black/30 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Storage Engine
              </span>
              {isMongo ? (
                <Database className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <HardDrive className="h-3.5 w-3.5 text-amber-300" />
              )}
            </div>
            <p
              className={`mt-1 text-xs font-medium ${
                health === null
                  ? 'text-zinc-400'
                  : isMongo
                    ? 'text-emerald-300'
                    : 'text-amber-200'
              }`}
            >
              {health === null
                ? 'Checking...'
                : isMongo
                  ? 'MongoDB Connected'
                  : 'In-Memory Active'}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleConsole}
            className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-cyan-400/35 hover:bg-cyan-500/10"
          >
            <span className="inline-flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-cyan-300" />
              <span>API Inspector</span>
            </span>
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200">
              {apiLogCount}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Navigation Tabs */}
      <nav
        aria-label="Mobile Workspace Navigation"
        className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-xl lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                isActive
                  ? 'bg-cyan-500/20 text-white ring-1 ring-cyan-400/40'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-cyan-300' : ''}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
