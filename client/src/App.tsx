import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertCircle,
  KeyRound,
  LayoutDashboard,
} from 'lucide-react';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { ApiConsoleDrawer } from '@/components/ApiConsoleDrawer';
import { ApiPostmanView } from '@/components/ApiPostmanView';
import { AuthSecurityView } from '@/components/AuthSecurityView';
import { AuthSessionBar } from '@/components/AuthSessionBar';
import { DeleteConfirmModal } from '@/components/DeleteConfirmModal';
import { HeaderBar } from '@/components/HeaderBar';
import { KpiGrid } from '@/components/KpiGrid';
import { SidebarNav, type ActiveTab } from '@/components/SidebarNav';
import { UserFilters } from '@/components/UserFilters';
import { UserModal } from '@/components/UserModal';
import { UserTable } from '@/components/UserTable';
import { useCallback, useEffect, useRef } from 'react';
import {
  ApiError,
  createUser,
  deleteUser,
  fetchHealth,
  listUsers,
  updateUser,
} from '@/services/api';
import type {
  ApiLogEntry,
  BasicAuthCredentials,
  HealthStatus,
  User,
  UserPayload,
  UserStatus,
} from '@/types/user';

const DEFAULT_CREDENTIALS: BasicAuthCredentials = {
  username: 'admin',
  password: 'admin123',
};

interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('directory');
  const [credentials, setCredentials] = useState<BasicAuthCredentials>(DEFAULT_CREDENTIALS);
  const [authStatus, setAuthStatus] = useState<'authenticated' | 'unauthorized' | 'checking'>(
    'checking'
  );
  const [authError, setAuthError] = useState<string | null>(null);

  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [allUsersSnapshot, setAllUsersSnapshot] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [search, setSearch] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const [apiLogs, setApiLogs] = useState<ApiLogEntry[]>([]);
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  const appendLog = useCallback((entry: ApiLogEntry) => {
    setApiLogs((prev) => [entry, ...prev].slice(0, 40));
  }, []);

  const loadHealth = useCallback(async () => {
    try {
      const data = await fetchHealth(appendLog);
      setHealth(data);
    } catch {
      setHealth(null);
    }
  }, [appendLog]);

  const loadUsers = useCallback(
    async (
      activeCreds: BasicAuthCredentials,
      activeSearch: string,
      activeRole: string,
      activeStatus: string
    ) => {
      setIsLoading(true);
      try {
        const res = await listUsers(
          activeCreds,
          {
            search: activeSearch,
            role: activeRole,
            status: activeStatus,
          },
          appendLog
        );
        setUsers(res.data);
        setAuthStatus('authenticated');
        setAuthError(null);

        const isUnfiltered =
          !activeSearch.trim() && activeRole === 'All' && activeStatus === 'All';
        if (isUnfiltered) {
          setAllUsersSnapshot(res.data);
        } else {
          listUsers(activeCreds, {})
            .then((full) => setAllUsersSnapshot(full.data))
            .catch(() => {});
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setAuthStatus('unauthorized');
          setAuthError(err.message);
          setUsers([]);
          showToast('error', `401 Unauthorized: ${err.message}`);
        } else {
          const message = err instanceof Error ? err.message : 'Failed to load users';
          showToast('error', message);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [appendLog, showToast]
  );

  // Initial health check
  useEffect(() => {
    let active = true;
    fetchHealth(appendLog)
      .then((data) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) setHealth(null);
      });
    return () => {
      active = false;
    };
  }, [appendLog]);

  // Debounced fetch when filters or credentials change
  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadUsers(credentials, search, roleFilter, statusFilter);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [credentials, search, roleFilter, statusFilter, loadUsers]);

  const handleRefreshAll = async () => {
    await Promise.all([
      loadHealth(),
      loadUsers(credentials, search, roleFilter, statusFilter),
    ]);
    showToast('success', 'Synchronized with backend API');
  };

  const handleApplyCredentials = (nextCreds: BasicAuthCredentials) => {
    setCredentials(nextCreds);
    setAuthStatus('checking');
  };

  const handleTestInvalidAuth = () => {
    const invalidCreds: BasicAuthCredentials = {
      username: 'invalid_user',
      password: 'wrong_password_401',
    };
    setCredentials(invalidCreds);
    setAuthStatus('checking');
    setIsConsoleOpen(true);
  };

  const handleResetDefault = () => {
    setCredentials(DEFAULT_CREDENTIALS);
    setAuthStatus('checking');
  };

  const handleOpenAddModal = () => {
    setEditingUser(null);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user: User) => {
    setEditingUser(user);
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (payload: UserPayload) => {
    setIsSubmitting(true);
    setModalError(null);
    try {
      if (editingUser) {
        await updateUser(credentials, editingUser._id, payload, appendLog);
        showToast('success', `Updated ${payload.name}`);
      } else {
        await createUser(credentials, payload, appendLog);
        showToast('success', `Created ${payload.name}`);
      }
      setIsModalOpen(false);
      await Promise.all([
        loadHealth(),
        loadUsers(credentials, search, roleFilter, statusFilter),
      ]);
    } catch (err) {
      if (err instanceof ApiError) {
        setModalError(err.message);
        if (err.status === 401) {
          setAuthStatus('unauthorized');
          setAuthError(err.message);
        }
      } else {
        setModalError('Unable to save user. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInlineStatusChange = async (user: User, nextStatus: UserStatus) => {
    if (user.status === nextStatus) return;
    setUpdatingStatusId(user._id);
    try {
      const res = await updateUser(credentials, user._id, { status: nextStatus }, appendLog);
      setUsers((prev) => prev.map((u) => (u._id === user._id ? res.data : u)));
      setAllUsersSnapshot((prev) => prev.map((u) => (u._id === user._id ? res.data : u)));
      showToast('success', `${user.name} marked ${nextStatus}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setAuthStatus('unauthorized');
        setAuthError(err.message);
      }
      const message = err instanceof Error ? err.message : 'Status update failed';
      showToast('error', message);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setIsDeleting(true);
    try {
      const target = deletingUser;
      await deleteUser(credentials, target._id, appendLog);
      setDeletingUser(null);
      showToast('success', `Deleted ${target.name}`);
      await Promise.all([
        loadHealth(),
        loadUsers(credentials, search, roleFilter, statusFilter),
      ]);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setAuthStatus('unauthorized');
        setAuthError(err.message);
        setDeletingUser(null);
      }
      const message = err instanceof Error ? err.message : 'Delete failed';
      showToast('error', message);
    } finally {
      setIsDeleting(false);
    }
  };

  const directoryUsersCount =
    allUsersSnapshot.length > 0 || authStatus === 'authenticated'
      ? allUsersSnapshot.length
      : users.length;

  return (
    <div className="relative min-h-screen text-zinc-100">
      <AmbientBackdrop />

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:items-start lg:gap-6 lg:py-6">
        <SidebarNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          health={health}
          authStatus={authStatus}
          userCount={directoryUsersCount}
          apiLogCount={apiLogs.length}
          onToggleConsole={() => setIsConsoleOpen((prev) => !prev)}
        />

        <main className="flex min-w-0 flex-1 flex-col gap-5">
          <HeaderBar
            activeTab={activeTab}
            health={health}
            isLoading={isLoading}
            isConsoleOpen={isConsoleOpen}
            apiLogCount={apiLogs.length}
            onRefresh={handleRefreshAll}
            onToggleConsole={() => setIsConsoleOpen((prev) => !prev)}
            onAddUser={handleOpenAddModal}
          />

          {/* Compact View Breadcrumb / Quick Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="h-3.5 w-3.5 text-cyan-400" />
              <span>
                {activeTab === 'directory' && 'Overview & User Directory'}
                {activeTab === 'auth' && 'HTTP Basic Auth & Security Controls'}
                {activeTab === 'api' && 'REST API Reference & Postman Collection'}
              </span>
            </div>
            {activeTab === 'directory' && (
              <button
                type="button"
                onClick={() => setActiveTab('auth')}
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-cyan-300"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Inspect Basic Auth Token &amp; Route Matrix</span>
              </button>
            )}
          </div>

          {activeTab === 'directory' && (
            <div className="space-y-5">
              <AuthSessionBar
                compact
                credentials={credentials}
                authStatus={authStatus}
                authError={authError}
                onApplyCredentials={handleApplyCredentials}
                onTestInvalidAuth={handleTestInvalidAuth}
                onResetDefault={handleResetDefault}
              />

              <KpiGrid
                users={
                  allUsersSnapshot.length > 0 || authStatus === 'authenticated'
                    ? allUsersSnapshot
                    : users
                }
                health={health}
              />

              <UserFilters
                search={search}
                roleFilter={roleFilter}
                statusFilter={statusFilter}
                onSearchChange={setSearch}
                onRoleChange={setRoleFilter}
                onStatusChange={setStatusFilter}
              />

              <UserTable
                users={users}
                isLoading={isLoading}
                authStatus={authStatus}
                updatingStatusId={updatingStatusId}
                onStatusChange={handleInlineStatusChange}
                onEdit={handleOpenEditModal}
                onDelete={setDeletingUser}
                onAddUser={handleOpenAddModal}
              />
            </div>
          )}

          {activeTab === 'auth' && (
            <AuthSecurityView
              credentials={credentials}
              authStatus={authStatus}
              authError={authError}
              onApplyCredentials={handleApplyCredentials}
              onTestInvalidAuth={handleTestInvalidAuth}
              onResetDefault={handleResetDefault}
            />
          )}

          {activeTab === 'api' && (
            <ApiPostmanView
              health={health}
              onRunHealthCheck={async () => {
                await loadHealth();
                setIsConsoleOpen(true);
                showToast('success', 'GET /api/health logged to API Console');
              }}
              onOpenConsole={() => setIsConsoleOpen(true)}
            />
          )}

          <ApiConsoleDrawer
            logs={apiLogs}
            isOpen={isConsoleOpen}
            onToggle={() => setIsConsoleOpen((prev) => !prev)}
            onClear={() => setApiLogs([])}
          />
        </main>
      </div>

      <UserModal
        isOpen={isModalOpen}
        editingUser={editingUser}
        serverError={modalError}
        isSubmitting={isSubmitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
      />

      <DeleteConfirmModal
        user={deletingUser}
        isDeleting={isDeleting}
        onCancel={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-xl ${
              toast.type === 'success'
                ? 'border-emerald-400/35 bg-emerald-950/85 text-emerald-100'
                : 'border-rose-400/35 bg-rose-950/85 text-rose-100'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-400" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
