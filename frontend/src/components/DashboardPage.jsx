import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckSquare,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  KANBAN_COLUMNS,
  KPI_STATS,
  NAV_ITEMS,
  ROLE_META,
} from '../data/mockData';

const NAV_ICONS = {
  dashboard: LayoutDashboard,
  projects: FolderKanban,
  team: Users,
  tasks: CheckSquare,
  reports: BarChart3,
};

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function DashboardPage({ user, onLogout }) {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const roleDetails = ROLE_META[user.role] || ROLE_META.Manager;

  const filteredColumns = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return KANBAN_COLUMNS.map((column) => ({
      ...column,
      tasks: column.tasks.filter(
        (task) =>
          !query ||
          task.title.toLowerCase().includes(query) ||
          task.project.toLowerCase().includes(query) ||
          task.id.toLowerCase().includes(query)
      ),
    }));
  }, [searchQuery]);

  const handleNavClick = (id) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col justify-between transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
                <Layers className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight">WorkSphere</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-4 space-y-1.5" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = NAV_ICONS[item.id];
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="rounded-xl bg-slate-800/80 p-3">
            <p className="text-xs text-slate-400">Signed in as</p>
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-700 text-sm text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 capitalize">
                {activeNav}
              </h1>
            </div>
            <span
              className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${roleDetails.badgeClass}`}
            >
              {user.role} View
            </span>
          </div>

          <div className="relative w-44 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter tasks..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
            />
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* Role Context Banner */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Week 1 Frontend Prototype
              </p>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                Welcome back, {user.name} ({user.role})
              </h2>
              <p className="text-sm text-slate-500">{roleDetails.summary}</p>
            </div>
            <span className="inline-flex items-center self-start sm:self-center px-3 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-xs font-medium">
              Static Kanban Preview
            </span>
          </div>

          {/* KPI Summary Cards */}
          <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {KPI_STATS.map((stat) => (
              <div
                key={stat.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className={`text-3xl font-bold ${stat.accent}`}>{stat.value}</span>
                  <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                    {stat.trend}
                  </span>
                </div>
              </div>
            ))}
          </section>

          {/* Static Kanban Board */}
          <section aria-label="Kanban board" className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Project Kanban Board
              </h3>
              <span className="text-xs text-slate-500">
                To Do • In Progress • Done
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredColumns.map((column) => (
                <div
                  key={column.id}
                  className="bg-slate-100/80 rounded-xl border border-slate-200 p-3.5 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${column.dotColor}`} />
                      <h4 className="font-semibold text-sm text-slate-800">{column.title}</h4>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${column.badgeColor}`}
                    >
                      {column.tasks.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {column.tasks.length === 0 ? (
                      <div className="bg-white/70 border border-dashed border-slate-300 rounded-lg p-4 text-center text-xs text-slate-500">
                        No matching tasks in {column.title}.
                      </div>
                    ) : (
                      column.tasks.map((task) => (
                        <article
                          key={task.id}
                          className="bg-white rounded-lg border border-slate-200 p-3.5 shadow-sm hover:border-teal-400 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-semibold text-slate-400">
                              {task.id} • {task.project}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                                PRIORITY_STYLES[task.priority]
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>
                          <h5 className="font-semibold text-sm text-slate-900">
                            {task.title}
                          </h5>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            {task.description}
                          </p>
                          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                              <Calendar className="w-3.5 h-3.5" />
                              {task.dueDate}
                            </span>
                            <span
                              title={`Assignee: ${task.assignee}`}
                              className="w-6 h-6 rounded-full bg-slate-800 text-white text-[10px] font-bold flex items-center justify-center"
                            >
                              {task.assignee}
                            </span>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
