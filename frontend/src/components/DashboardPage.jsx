import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  FolderKanban,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { KANBAN_COLUMNS, NAV_ITEMS } from '../data/mockData';
import ProjectsView from './ProjectsView';
import TeamView from './TeamView';
import TasksView from './TasksView';
import ReportsView from './ReportsView';
import HistoryView from './HistoryView';

const NAV_ICONS = {
  dashboard: LayoutDashboard,
  projects: FolderKanban,
  team: Users,
  tasks: CheckSquare,
  reports: BarChart3,
  history: History,
};

const ROLE_BADGE_STYLES = {
  ADMIN: 'bg-[#18181B] dark:bg-zinc-100 text-white dark:text-zinc-900',
  MANAGER: 'bg-[#B45309] text-white',
  EMPLOYEE: 'bg-[#0F766E] text-white',
};

const PRIORITY_STYLES = {
  HIGH: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/80',
  MEDIUM: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/80',
  LOW: 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300/80 dark:border-zinc-700',
};

const COLUMN_ACCENTS = {
  TO_DO: 'border-t-sky-600 dark:border-t-sky-500',
  IN_PROGRESS: 'border-t-amber-600 dark:border-t-amber-500',
  DONE: 'border-t-emerald-600 dark:border-t-emerald-500',
};

function toInitials(name) {
  if (!name) return 'WS';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function DashboardPage({
  currentUser,
  users,
  projects,
  tasks,
  teams,
  history,
  apiConnected,
  theme,
  onToggleTheme,
  onRetryConnection,
  onLogout,
  onCreateTask,
  onUpdateTaskStatus,
  onDeleteTask,
  onAddUser,
  onChangeUserRole,
  onDecideApproval,
  onResetPassword,
  onChangeOwnPassword,
  onRemoveUser,
  onCreateProject,
  onUpdateProjectStatus,
  onDeleteProject,
  onCreateTeam,
  onUpdateTeam,
  onDeleteTeam,
  onRestoreTask,
  onRestoreProject,
}) {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyMyTasks, setOnlyMyTasks] = useState(currentUser.role === 'EMPLOYEE');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordErr, setPasswordErr] = useState('');

  const canDeleteTasks = currentUser.role === 'ADMIN' || currentUser.role === 'MANAGER';
  const canManageTeam = currentUser.role === 'ADMIN' || currentUser.role === 'MANAGER';
  const pendingCount = users.filter((u) => u.accountStatus === 'PENDING').length;
  const approvedUsers = useMemo(
    () => users.filter((u) => (u.accountStatus || 'APPROVED') === 'APPROVED'),
    [users]
  );

  const handleNavClick = (id) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
  };

  const dashboardTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (
        onlyMyTasks &&
        task.assignee?.toLowerCase() !== currentUser.fullName.toLowerCase()
      ) {
        return false;
      }
      if (
        query &&
        !task.title.toLowerCase().includes(query) &&
        !(task.project || '').toLowerCase().includes(query) &&
        !(task.assignee || '').toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, onlyMyTasks, currentUser.fullName, searchQuery]);

  const toDoCount = dashboardTasks.filter((t) => t.status === 'TO_DO').length;
  const inProgressCount = dashboardTasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const doneCount = dashboardTasks.filter((t) => t.status === 'DONE').length;

  const roleSummary =
    currentUser.role === 'ADMIN'
      ? 'Full Admin access across tasks, projects, roles, team removal, and history.'
      : currentUser.role === 'MANAGER'
      ? 'Assign tasks, delete tasks or completed projects, and view history.'
      : 'Focus on your assigned sprint tasks and update progress cleanly.';

  return (
    <div className="min-h-screen bg-[#EFEFF1] dark:bg-[#0B0B0D] flex flex-col lg:flex-row overflow-x-clip transition-colors">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (matches Login Matte Obsidian Showcase) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 bg-[#111113] text-zinc-100 border-r border-zinc-800/90 transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="relative h-full flex flex-col justify-between overflow-y-auto overflow-x-hidden">
          <div className="absolute -right-14 -top-10 w-52 h-1.5 rotate-[-38deg] bg-gradient-to-r from-transparent via-amber-400/20 to-transparent pointer-events-none" />
          <div className="relative z-10">
          <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-800/90">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center relative shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-[#111113]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M4 5l4.2 14h2.5L12 12.6 13.3 19h2.5L20 5h-2.8l-2.6 9.5L13.1 7h-2.2l-1.5 7.5L6.8 5H4z" />
                </svg>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-600 border-2 border-[#111113]" />
              </div>
              <span className="font-bold text-lg tracking-tight text-white">WorkSphere</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-zinc-400 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3.5 space-y-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = NAV_ICONS[item.id];
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#222226] text-white border border-zinc-700/70 shadow-sm'
                      : 'text-zinc-400 hover:bg-[#1A1A1E] hover:text-zinc-100 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-zinc-400'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'team' && canManageTeam && pendingCount > 0 && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-zinc-950">
                      {pendingCount}
                    </span>
                  )}
                  {item.id === 'history' &&
                    (history.tasks.length > 0 || history.projects.length > 0) && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-200 border border-zinc-700">
                        {history.tasks.length + history.projects.length}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="relative z-10 p-4 border-t border-zinc-800/90 space-y-2.5">
          <div className="rounded-xl bg-[#1C1C20] border border-zinc-800 p-3">
            <p className="text-[11px] text-zinc-400">Signed in as</p>
            <p className="text-sm font-semibold text-white truncate">{currentUser.fullName}</p>
            <p className="text-xs text-amber-400 font-semibold mt-0.5">{currentUser.role}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowPasswordModal(true);
              setPasswordMsg('');
              setPasswordErr('');
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-zinc-800 bg-[#18181C] text-xs font-medium text-zinc-200 hover:bg-[#222226] transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            Change Password
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-zinc-800 text-sm text-zinc-300 hover:bg-[#222226] hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#F7F7F9]/95 dark:bg-[#131316]/95 backdrop-blur border-b border-zinc-200/90 dark:border-zinc-800/90 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-20 transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-[#EAEAEF] dark:hover:bg-zinc-800 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-white capitalize truncate">
              {activeNav}
            </h1>
            <span
              className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
                ROLE_BADGE_STYLES[currentUser.role] || ROLE_BADGE_STYLES.EMPLOYEE
              }`}
            >
              {currentUser.role}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeNav === 'dashboard' && (
              <div className="hidden sm:block relative w-48 md:w-56">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter tasks..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#EFEFF2] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600 focus:bg-white dark:focus:bg-[#222226]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="p-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#EFEFF2] dark:bg-[#1C1C20] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-[#242429] transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-zinc-700" />
              )}
            </button>

            {apiConnected ? (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200/90 dark:border-emerald-800/70">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                API Connected
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onRetryConnection?.().catch(() => {})}
                title="Click to reconnect to backend"
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-medium bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200/90 dark:border-amber-800/70 hover:bg-amber-100 dark:hover:bg-amber-900/60"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Local Preview (Retry API)
              </button>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeNav === 'dashboard' && (
            <div className="space-y-6">
              {/* Role Context Banner */}
              <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
                <div>
                  <h2 className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 dark:text-white">
                    Welcome back, {currentUser.fullName}
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">{roleSummary}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOnlyMyTasks((prev) => !prev)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      onlyMyTasks
                        ? 'bg-[#18181B] dark:bg-zinc-100 text-white dark:text-zinc-900 border-[#18181B] dark:border-zinc-100'
                        : 'bg-[#EFEFF2] dark:bg-[#1E1E24] text-zinc-700 dark:text-zinc-200 border-zinc-300/80 dark:border-zinc-700/80 hover:bg-zinc-200/70 dark:hover:bg-[#26262E]'
                    }`}
                  >
                    {onlyMyTasks ? 'Showing: My Tasks' : 'Showing: All Tasks'}
                  </button>
                  {(currentUser.role === 'MANAGER' || currentUser.role === 'ADMIN') && (
                    <button
                      type="button"
                      onClick={() => setActiveNav('tasks')}
                      className="px-3.5 py-1.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-semibold shadow-sm transition-colors"
                    >
                      + Assign Task
                    </button>
                  )}
                  {currentUser.role === 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => setActiveNav('team')}
                      className="px-3.5 py-1.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold shadow-sm transition-colors"
                    >
                      Manage Team
                    </button>
                  )}
                </div>
              </div>

              {/* KPI Cards */}
              <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 shadow-sm">
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Projects</p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-3xl font-bold text-sky-700 dark:text-sky-400">
                      {projects.length}
                    </span>
                    <span className="text-xs font-medium text-sky-800 dark:text-sky-300 bg-sky-100/80 dark:bg-sky-950/60 px-2.5 py-1 rounded-full">
                      {projects.filter((p) => p.status === 'ACTIVE').length} active
                    </span>
                  </div>
                </div>
                <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 shadow-sm">
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Open tasks</p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-3xl font-bold text-amber-700 dark:text-amber-400">
                      {toDoCount + inProgressCount}
                    </span>
                    <span className="text-xs font-medium text-amber-800 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/60 px-2.5 py-1 rounded-full">
                      {inProgressCount} in progress
                    </span>
                  </div>
                </div>
                <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 shadow-sm">
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Completed</p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
                      {doneCount}
                    </span>
                    <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full">
                      Done column
                    </span>
                  </div>
                </div>
              </section>

              {/* Interactive Kanban Board */}
              <section aria-label="Kanban board" className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                      Interactive Kanban Board
                    </h3>
                    <span className="sm:hidden text-[11px] text-zinc-500 dark:text-zinc-400">
                      Tap status to move
                    </span>
                  </div>
                  <div className="sm:hidden relative w-full">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter tasks..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#F7F7F9] dark:bg-[#16161A] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
                    />
                  </div>
                  <span className="hidden sm:inline text-xs text-zinc-500 dark:text-zinc-400">
                    Drag cards or click status buttons to move
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {KANBAN_COLUMNS.map((column) => {
                    const colTasks = dashboardTasks.filter((t) => t.status === column.id);
                    const isDropTarget = dragOverColumn === column.id;
                    return (
                      <div
                        key={column.id}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverColumn(column.id);
                        }}
                        onDragLeave={() => setDragOverColumn(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragOverColumn(null);
                          if (draggedTaskId != null) {
                            onUpdateTaskStatus(draggedTaskId, column.id);
                            setDraggedTaskId(null);
                          }
                        }}
                        className={`rounded-2xl border border-t-4 ${
                          COLUMN_ACCENTS[column.id] || 'border-t-zinc-400'
                        } p-3.5 flex flex-col gap-3 transition-colors ${
                          isDropTarget
                            ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-400 dark:border-amber-600'
                            : 'bg-[#E5E5EA]/70 dark:bg-[#121215] border-zinc-200/90 dark:border-zinc-800/90'
                        }`}
                      >
                        <div className="flex items-center justify-between px-1">
                          <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${column.dotColor}`} />
                            <h4 className="font-semibold text-sm text-zinc-800 dark:text-zinc-100">
                              {column.title}
                            </h4>
                          </div>
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${column.badgeColor}`}
                          >
                            {colTasks.length}
                          </span>
                        </div>

                        <div className="space-y-2.5">
                          {colTasks.length === 0 ? (
                            <div className="bg-[#F7F7F9]/80 dark:bg-[#16161A]/60 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl p-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
                              Drop or move tasks to {column.title}.
                            </div>
                          ) : (
                            colTasks.map((task) => (
                              <article
                                key={task.id}
                                draggable
                                onDragStart={() => setDraggedTaskId(task.id)}
                                onDragEnd={() => {
                                  setDraggedTaskId(null);
                                  setDragOverColumn(null);
                                }}
                                className="bg-[#F7F7F9] dark:bg-[#18181D] rounded-xl border border-zinc-200/90 dark:border-zinc-800 p-3.5 shadow-sm hover:border-amber-500/70 dark:hover:border-amber-500/60 hover:shadow transition-all cursor-grab active:cursor-grabbing"
                              >
                                <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                                  <span className="text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 truncate min-w-0">
                                    WS-{task.id} • {task.project || 'WorkSphere'}
                                  </span>
                                  <span
                                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                                      PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.MEDIUM
                                    }`}
                                  >
                                    {task.priority}
                                  </span>
                                </div>
                                <h5 className="font-semibold text-sm text-zinc-900 dark:text-white break-words">
                                  {task.title}
                                </h5>
                                {task.description && (
                                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed break-words">
                                    {task.description}
                                  </p>
                                )}

                                <div className="mt-3 pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between gap-2 min-w-0">
                                  <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 truncate min-w-0">
                                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                                    <span className="truncate">
                                      {task.assignee}
                                      {task.dueDate ? ` • Due ${task.dueDate}` : ''}
                                    </span>
                                  </span>
                                  <span className="w-6 h-6 rounded-full bg-[#18181B] dark:bg-zinc-700 text-amber-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                                    {toInitials(task.assignee)}
                                  </span>
                                </div>

                                {/* Status Move + Delete Buttons */}
                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                  {task.status !== 'TO_DO' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateTaskStatus(task.id, 'TO_DO')}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-sky-200 dark:border-sky-800/80 bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-800 dark:text-sky-300 text-[11px] font-semibold"
                                    >
                                      <RotateCcw className="w-3 h-3" />
                                      To Do
                                    </button>
                                  )}
                                  {task.status !== 'IN_PROGRESS' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateTaskStatus(task.id, 'IN_PROGRESS')}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-amber-200 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-[11px] font-semibold"
                                    >
                                      <Clock className="w-3 h-3" />
                                      In Progress
                                    </button>
                                  )}
                                  {task.status !== 'DONE' && (
                                    <button
                                      type="button"
                                      onClick={() => onUpdateTaskStatus(task.id, 'DONE')}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold"
                                    >
                                      <CheckCircle2 className="w-3 h-3" />
                                      Completed
                                    </button>
                                  )}
                                  {canDeleteTasks && (
                                    <button
                                      type="button"
                                      onClick={() => onDeleteTask(task.id)}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-rose-200 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-[11px] font-semibold ml-auto"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </article>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {activeNav === 'projects' && (
            <ProjectsView
              projects={projects}
              tasks={tasks}
              currentUser={currentUser}
              onCreateProject={onCreateProject}
              onUpdateProjectStatus={onUpdateProjectStatus}
              onDeleteProject={onDeleteProject}
            />
          )}

          {activeNav === 'team' && (
            <TeamView
              users={users}
              teams={teams}
              projects={projects}
              currentUser={currentUser}
              onAddUser={onAddUser}
              onChangeUserRole={onChangeUserRole}
              onDecideApproval={onDecideApproval}
              onResetPassword={onResetPassword}
              onRemoveUser={onRemoveUser}
              onCreateTeam={onCreateTeam}
              onUpdateTeam={onUpdateTeam}
              onDeleteTeam={onDeleteTeam}
            />
          )}

          {activeNav === 'tasks' && (
            <TasksView
              tasks={tasks}
              users={approvedUsers}
              projects={projects}
              currentUser={currentUser}
              onCreateTask={onCreateTask}
              onUpdateStatus={onUpdateTaskStatus}
              onDeleteTask={onDeleteTask}
            />
          )}

          {activeNav === 'reports' && (
            <ReportsView tasks={tasks} users={approvedUsers} projects={projects} />
          )}

          {activeNav === 'history' && (
            <HistoryView
              history={history}
              currentUser={currentUser}
              onRestoreTask={onRestoreTask}
              onRestoreProject={onRestoreProject}
            />
          )}
        </main>
      </div>

      {/* Change Own Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-zinc-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setPasswordErr('');
              setPasswordMsg('');
              if (newPassword.length < 6) {
                setPasswordErr('New password must be at least 6 characters.');
                return;
              }
              try {
                await onChangeOwnPassword(currentPassword, newPassword);
                setPasswordMsg('Your password has been updated.');
                setCurrentPassword('');
                setNewPassword('');
              } catch (err) {
                setPasswordErr(err.message || 'Could not update password.');
              }
            }}
            className="w-full max-w-sm bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800 p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">Change My Password</h3>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {passwordErr && (
              <p className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3 py-2 rounded-xl">
                {passwordErr}
              </p>
            )}
            {passwordMsg && (
              <p className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 rounded-xl">
                {passwordMsg}
              </p>
            )}
            <div className="space-y-3">
              <input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
              />
              <input
                type="password"
                placeholder="New password (min 6 chars)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-semibold"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
