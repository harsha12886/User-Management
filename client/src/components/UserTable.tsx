import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  Loader2,
  Mail,
  Pencil,
  Phone,
  ShieldAlert,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { USER_STATUSES, type User, type UserRole, type UserStatus } from '@/types/user';

interface UserTableProps {
  users: User[];
  isLoading: boolean;
  authStatus: 'authenticated' | 'unauthorized' | 'checking';
  updatingStatusId: string | null;
  onStatusChange: (user: User, nextStatus: UserStatus) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onAddUser: () => void;
}

const ROLE_STYLES: Record<UserRole, string> = {
  Admin: 'border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-200',
  Manager: 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200',
  Developer: 'border-indigo-400/35 bg-indigo-500/15 text-indigo-200',
  Intern: 'border-zinc-400/30 bg-zinc-500/15 text-zinc-300',
};

const STATUS_STYLES: Record<UserStatus, { pill: string; dot: string }> = {
  Active: {
    pill: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
    dot: 'bg-emerald-400',
  },
  Pending: {
    pill: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
    dot: 'bg-amber-400',
  },
  Inactive: {
    pill: 'border-rose-400/35 bg-rose-500/15 text-rose-200',
    dot: 'bg-rose-400',
  },
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

export function UserTable({
  users,
  isLoading,
  authStatus,
  updatingStatusId,
  onStatusChange,
  onEdit,
  onDelete,
  onAddUser,
}: UserTableProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.2 }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/40 backdrop-blur-xl"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />

      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-white">User Directory</h2>
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
            {users.length} {users.length === 1 ? 'record' : 'records'}
          </span>
        </div>
        <span className="hidden text-xs text-zinc-400 sm:inline">
          Click any status badge to toggle via <code className="text-cyan-300">PUT /api/users/:id</code>
        </span>
      </div>

      {authStatus === 'unauthorized' ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-500/15 text-rose-300">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">Authentication Required (401)</h3>
          <p className="mt-1 max-w-md text-xs text-zinc-400 sm:text-sm">
            The <code className="text-rose-300">/api/users</code> endpoints rejected the current HTTP
            Basic Auth credentials. Restore valid credentials in the session bar above to reload
            the directory.
          </p>
        </div>
      ) : isLoading && users.length === 0 ? (
        <div className="flex items-center justify-center gap-2.5 px-6 py-16 text-sm text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
          <span>Loading user directory...</span>
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
            <UserPlus className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold text-white">No matching users found</h3>
          <p className="mt-1 max-w-sm text-xs text-zinc-400 sm:text-sm">
            Adjust your search or filter criteria, or create a new user account directly.
          </p>
          <button
            type="button"
            onClick={onAddUser}
            className="mt-4 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          >
            + Create First User
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 bg-black/25 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <th className="px-5 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              <AnimatePresence initial={false}>
                {users.map((user) => {
                  const statusStyle = STATUS_STYLES[user.status] ?? STATUS_STYLES.Active;
                  const roleStyle = ROLE_STYLES[user.role] ?? ROLE_STYLES.Intern;
                  const isUpdatingThis = updatingStatusId === user._id;

                  return (
                    <motion.tr
                      key={user._id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="group transition-colors hover:bg-white/[0.035]"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-cyan-500/20 via-indigo-500/15 to-zinc-800/40 text-xs font-semibold text-cyan-200">
                            {getInitials(user.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">{user.name}</p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-400">
                              <span className="inline-flex items-center gap-1 truncate">
                                <Mail className="h-3 w-3 text-zinc-500" />
                                {user.email}
                              </span>
                              {user.phone && (
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="h-3 w-3 text-zinc-500" />
                                  {user.phone}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${roleStyle}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-300">
                          <Building2 className="h-3.5 w-3.5 text-zinc-500" />
                          {user.department || 'Engineering'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle.pill}`}
                        >
                          {isUpdatingThis ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                          )}
                          <select
                            value={user.status}
                            disabled={isUpdatingThis}
                            aria-label={`Change status for ${user.name}`}
                            onChange={(e) =>
                              onStatusChange(user, e.target.value as UserStatus)
                            }
                            className="cursor-pointer bg-transparent text-xs font-medium outline-none"
                          >
                            {USER_STATUSES.map((st) => (
                              <option key={st} value={st} className="bg-zinc-900 text-zinc-100">
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-zinc-400">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.94 }}
                            onClick={() => onEdit(user)}
                            aria-label={`Edit ${user.name}`}
                            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/15 hover:text-cyan-200"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </motion.button>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.94 }}
                            onClick={() => onDelete(user)}
                            aria-label={`Delete ${user.name}`}
                            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-300 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </motion.section>
  );
}
