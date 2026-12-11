import { motion } from 'framer-motion';
import { Activity, Database, HardDrive, Shield, Users } from 'lucide-react';
import type { HealthStatus, User } from '@/types/user';

interface KpiGridProps {
  users: User[];
  health: HealthStatus | null;
}

export function KpiGrid({ users, health }: KpiGridProps) {
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === 'Active').length;
  const leadershipCount = users.filter(
    (u) => u.role === 'Admin' || u.role === 'Manager'
  ).length;
  const activePercent = totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;
  const isMongo = health?.mongoConnected ?? false;

  const cards = [
    {
      label: 'Total Users',
      value: String(totalUsers),
      subtext: 'Registered workspace identities',
      icon: Users,
      accent: 'from-cyan-500/20 to-sky-500/5 border-cyan-400/20 text-cyan-300',
      glow: 'group-hover:border-cyan-400/35',
    },
    {
      label: 'Active Users',
      value: String(activeUsers),
      subtext: `${activePercent}% of directory currently active`,
      icon: Activity,
      accent: 'from-emerald-500/20 to-teal-500/5 border-emerald-400/20 text-emerald-300',
      glow: 'group-hover:border-emerald-400/35',
    },
    {
      label: 'Admins & Managers',
      value: String(leadershipCount),
      subtext: 'Privileged governance accounts',
      icon: Shield,
      accent: 'from-indigo-500/20 to-violet-500/5 border-indigo-400/20 text-indigo-300',
      glow: 'group-hover:border-indigo-400/35',
    },
    {
      label: 'Backend Storage',
      value: health ? (isMongo ? 'MongoDB Connected' : 'In-Memory Active') : 'Connecting...',
      subtext: health
        ? isMongo
          ? 'Persistent Mongoose cluster'
          : 'Auto-seeded 5-user fallback store'
        : 'Probing /api/health',
      icon: isMongo ? Database : HardDrive,
      accent: isMongo
        ? 'from-emerald-500/20 to-cyan-500/5 border-emerald-400/25 text-emerald-300'
        : 'from-amber-500/20 to-orange-500/5 border-amber-400/25 text-amber-300',
      glow: isMongo ? 'group-hover:border-emerald-400/40' : 'group-hover:border-amber-400/40',
      isTextValue: true,
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 + index * 0.05 }}
            whileHover={{ y: -2 }}
            className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-lg shadow-black/25 backdrop-blur-xl transition-colors ${card.glow}`}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-60" />

            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  {card.label}
                </p>
                <p
                  className={`mt-2 font-semibold tracking-tight text-white ${
                    card.isTextValue ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'
                  }`}
                >
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-zinc-400">{card.subtext}</p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${card.accent}`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
        );
      })}
    </section>
  );
}
