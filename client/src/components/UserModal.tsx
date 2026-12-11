import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Loader2, Save, UserPlus, X } from 'lucide-react';
import {
  USER_ROLES,
  USER_STATUSES,
  type User,
  type UserPayload,
  type UserRole,
  type UserStatus,
} from '@/types/user';

interface UserModalProps {
  isOpen: boolean;
  editingUser: User | null;
  serverError: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: UserPayload) => Promise<void>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const buildInitialForm = (editingUser: User | null): UserPayload =>
  editingUser
    ? {
        name: editingUser.name,
        email: editingUser.email,
        role: editingUser.role,
        department: editingUser.department || 'Engineering',
        status: editingUser.status,
        phone: editingUser.phone || '',
      }
    : {
        name: '',
        email: '',
        role: 'Intern',
        department: 'Engineering',
        status: 'Active',
        phone: '',
      };

function UserModalContent({
  editingUser,
  serverError,
  isSubmitting,
  onClose,
  onSubmit,
}: Omit<UserModalProps, 'isOpen'>) {
  const [form, setForm] = useState<UserPayload>(() => buildInitialForm(editingUser));
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors: Partial<Record<keyof UserPayload, string>> = {};
  if (!form.name.trim()) {
    errors.name = 'Full name is required.';
  }
  if (!form.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(form.email.trim())) {
    errors.email = 'Enter a valid email address (e.g. alex@company.com).';
  }

  const isValid = Object.keys(errors).length === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true });
    if (!isValid || isSubmitting) return;

    await onSubmit({
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      department: form.department.trim() || 'Engineering',
      phone: form.phone.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-modal-title"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ duration: 0.2 }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-zinc-900/90 p-6 shadow-2xl shadow-black/60 backdrop-blur-2xl"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h2 id="user-modal-title" className="text-base font-semibold text-white">
                {editingUser ? 'Edit User Account' : 'Create New User'}
              </h2>
              <p className="text-xs text-zinc-400">
                {editingUser
                  ? `Updating ${editingUser.name} via PUT /api/users/${editingUser._id}`
                  : 'Dispatches POST /api/users with Basic Auth'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {serverError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{serverError}</span>
            </div>
          )}

          <div>
            <label htmlFor="user-name" className="mb-1.5 block text-xs font-medium text-zinc-300">
              Full Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="user-name"
              name="name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              placeholder="e.g. Maya Lin"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-cyan-400/50"
            />
            {touched.name && errors.name && (
              <p className="mt-1 text-xs text-rose-400">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="user-email" className="mb-1.5 block text-xs font-medium text-zinc-300">
              Email Address <span className="text-rose-400">*</span>
            </label>
            <input
              id="user-email"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              placeholder="maya.lin@company.com"
              className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-cyan-400/50"
            />
            {touched.email && errors.email && (
              <p className="mt-1 text-xs text-rose-400">{errors.email}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="user-role" className="mb-1.5 block text-xs font-medium text-zinc-300">Role</label>
              <select
                id="user-role"
                name="role"
                value={form.role}
                onChange={(e) =>
                  setForm((f) => ({ ...f, role: e.target.value as UserRole }))
                }
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400/50"
              >
                {USER_ROLES.map((role) => (
                  <option key={role} value={role} className="bg-zinc-900">
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="user-status" className="mb-1.5 block text-xs font-medium text-zinc-300">Status</label>
              <select
                id="user-status"
                name="status"
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as UserStatus }))
                }
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400/50"
              >
                {USER_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-zinc-900">
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="user-department" className="mb-1.5 block text-xs font-medium text-zinc-300">
                Department
              </label>
              <input
                id="user-department"
                name="department"
                type="text"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                placeholder="Engineering"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-cyan-400/50"
              />
            </div>

            <div>
              <label htmlFor="user-phone" className="mb-1.5 block text-xs font-medium text-zinc-300">
                Phone <span className="text-zinc-500">(optional)</span>
              </label>
              <input
                id="user-phone"
                name="phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+1 (415) 555-0192"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-cyan-400/50"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 px-4 py-2 text-xs font-semibold text-white transition hover:from-cyan-500/35 hover:to-indigo-500/35 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5 text-cyan-300" />
              )}
              <span>{editingUser ? 'Save Changes' : 'Create User'}</span>
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function UserModal({
  isOpen,
  editingUser,
  serverError,
  isSubmitting,
  onClose,
  onSubmit,
}: UserModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <UserModalContent
          key={editingUser?._id ?? 'create-user'}
          editingUser={editingUser}
          serverError={serverError}
          isSubmitting={isSubmitting}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </AnimatePresence>
  );
}
