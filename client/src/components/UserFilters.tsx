import { motion } from 'framer-motion';
import { Filter, Search, X } from 'lucide-react';
import { USER_ROLES, USER_STATUSES } from '@/types/user';

interface UserFiltersProps {
  search: string;
  roleFilter: string;
  statusFilter: string;
  onSearchChange: (val: string) => void;
  onRoleChange: (val: string) => void;
  onStatusChange: (val: string) => void;
}

export function UserFilters({
  search,
  roleFilter,
  statusFilter,
  onSearchChange,
  onRoleChange,
  onStatusChange,
}: UserFiltersProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between"
    >
      {/* Search Input */}
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          id="directory-search"
          name="search"
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name, email, department, or phone..."
          aria-label="Search users"
          className="w-full rounded-xl border border-white/10 bg-black/35 py-2 pl-9 pr-8 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-cyan-400/50 focus:bg-black/50"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Role & Status Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/35 px-3 py-2">
          <Filter className="h-3.5 w-3.5 text-zinc-400" />
          <select
            id="directory-role-filter"
            name="roleFilter"
            value={roleFilter}
            onChange={(e) => onRoleChange(e.target.value)}
            aria-label="Filter by role"
            className="bg-transparent text-xs font-medium text-zinc-200 outline-none"
          >
            <option value="All" className="bg-zinc-900">
              All Roles
            </option>
            {USER_ROLES.map((role) => (
              <option key={role} value={role} className="bg-zinc-900">
                {role}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center rounded-xl border border-white/10 bg-black/35 p-1">
          {['All', ...USER_STATUSES].map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onStatusChange(status)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 shadow-sm ring-1 ring-cyan-400/40'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
