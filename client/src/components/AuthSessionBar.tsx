import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { encodeBasicAuth } from '@/services/api';
import type { BasicAuthCredentials } from '@/types/user';

interface AuthSessionBarProps {
  credentials: BasicAuthCredentials;
  authStatus: 'authenticated' | 'unauthorized' | 'checking';
  authError: string | null;
  compact?: boolean;
  onApplyCredentials: (creds: BasicAuthCredentials) => void;
  onTestInvalidAuth: () => void;
  onResetDefault: () => void;
}

export function AuthSessionBar({
  credentials,
  authStatus,
  authError,
  compact = false,
  onApplyCredentials,
  onTestInvalidAuth,
  onResetDefault,
}: AuthSessionBarProps) {
  const [username, setUsername] = useState(credentials.username);
  const [password, setPassword] = useState(credentials.password);
  const [showPassword, setShowPassword] = useState(false);

  // Sync local input fields when parent resets or tests invalid credentials
  const [prevCreds, setPrevCreds] = useState(credentials);
  if (
    prevCreds.username !== credentials.username ||
    prevCreds.password !== credentials.password
  ) {
    setPrevCreds(credentials);
    setUsername(credentials.username);
    setPassword(credentials.password);
  }

  const encodedPreview = encodeBasicAuth({ username, password });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyCredentials({ username, password });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 }}
      className="rounded-2xl border border-white/10 bg-zinc-900/50 p-4 shadow-xl shadow-black/30 backdrop-blur-xl sm:px-5"
    >
      <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              authStatus === 'unauthorized'
                ? 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                : 'border-indigo-400/30 bg-indigo-500/15 text-indigo-300'
            }`}
          >
            {authStatus === 'unauthorized' ? (
              <ShieldAlert className="h-4 w-4" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
                HTTP Basic Auth Session
              </span>
              {authStatus === 'authenticated' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  200 Authorized
                </span>
              )}
              {authStatus === 'unauthorized' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300">
                  <AlertTriangle className="h-3 w-3" />
                  401 Unauthorized
                </span>
              )}
            </div>
            {!compact && (
              <p className="mt-0.5 font-mono text-[11px] text-zinc-400 break-all">
                Authorization: <span className="text-cyan-300">{encodedPreview}</span>
              </p>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/30 px-2.5 py-1.5 focus-within:border-cyan-400/50">
            <label htmlFor="basic-auth-username" className="text-[11px] font-medium text-zinc-500">
              User
            </label>
            <input
              id="basic-auth-username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-label="Basic Auth Username"
              placeholder="username"
              className="w-24 bg-transparent font-mono text-xs text-zinc-100 outline-none sm:w-28"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/30 px-2.5 py-1.5 focus-within:border-cyan-400/50">
            <Lock className="h-3 w-3 text-zinc-500" />
            <input
              id="basic-auth-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Basic Auth Password"
              placeholder="password"
              className="w-28 bg-transparent font-mono text-xs text-zinc-100 outline-none sm:w-32"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-zinc-400 transition hover:text-zinc-200"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          >
            Connect
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onTestInvalidAuth}
            className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/20"
          >
            Test Invalid (401)
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onResetDefault}
            title="Reset to admin / admin123"
            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </motion.button>
        </form>
      </div>

      <AnimatePresence>
        {authStatus === 'unauthorized' && authError && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 overflow-hidden"
          >
            <div className="flex flex-col justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
                <span>
                  <strong className="font-semibold">401 Unauthorized Response:</strong> {authError}
                </span>
              </div>
              <button
                type="button"
                onClick={onResetDefault}
                className="shrink-0 self-start rounded-lg border border-rose-400/30 bg-rose-500/20 px-2.5 py-1 font-medium text-rose-100 transition hover:bg-rose-500/30 sm:self-auto"
              >
                Restore Valid Credentials
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
