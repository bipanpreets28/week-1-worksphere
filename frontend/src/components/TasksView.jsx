import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Plus, Trash2, UserCheck } from 'lucide-react';

const STATUS_LABELS = {
  TO_DO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Completed',
};

const STATUS_STYLES = {
  TO_DO: 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300',
  IN_PROGRESS: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300',
  DONE: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300',
};

export default function TasksView({
  tasks,
  users,
  projects,
  currentUser,
  onCreateTask,
  onUpdateStatus,
  onDeleteTask,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [project, setProject] = useState(projects[0]?.name || 'WorkSphere UI');
  const [dueDate, setDueDate] = useState('');
  const [assignTarget, setAssignTarget] = useState('ALL_EMPLOYEES');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = currentUser.role === 'ADMIN';
  const isManager = currentUser.role === 'MANAGER';
  const isEmployee = currentUser.role === 'EMPLOYEE';
  const canManageTasks = isAdmin || isManager;
  const employees = users.filter((u) => u.role === 'EMPLOYEE');

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (isEmployee) {
        const matchesUser =
          task.assignee?.toLowerCase() === currentUser.fullName.toLowerCase() ||
          task.assignee?.toLowerCase() === 'everyone';
        if (!matchesUser) return false;
      }
      if (statusFilter !== 'ALL' && task.status !== statusFilter) return false;
      return true;
    });
  }, [tasks, isEmployee, currentUser.fullName, statusFilter]);

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    setError('');
    setFeedback('');
    setSubmitting(true);

    try {
      const targets =
        assignTarget === 'ALL_EMPLOYEES'
          ? (employees.length ? employees : users).map((u) => u.fullName)
          : [assignTarget];

      for (const person of targets) {
        await onCreateTask({
          title: title.trim(),
          description: description.trim(),
          status: 'TO_DO',
          priority,
          assignee: person,
          project,
          dueDate: dueDate || null,
        });
      }

      setFeedback(
        assignTarget === 'ALL_EMPLOYEES'
          ? `Assigned "${title.trim()}" to everyone (${targets.length} members) in To Do.`
          : `Assigned "${title.trim()}" to ${targets[0]} in To Do.`
      );
      setTitle('');
      setDescription('');
      setDueDate('');
    } catch (err) {
      setError(err.message || 'Could not assign task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (task) => {
    setError('');
    setFeedback('');
    try {
      await onDeleteTask(task.id);
      setFeedback(`Deleted "${task.title}" and moved it to History.`);
    } catch (err) {
      setError(err.message || 'Could not delete task.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
            {isEmployee ? 'My Assigned Tasks' : 'Task Management'}
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {canManageTasks
              ? 'Assign new tasks to a single person or everyone, update status, or delete tasks to History.'
              : 'View your assigned tasks and update progress to In Progress or Completed.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', 'TO_DO', 'IN_PROGRESS', 'DONE'].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                statusFilter === filter
                  ? 'bg-[#18181B] dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm'
                  : 'bg-[#F7F7F9] dark:bg-[#16161A] border border-zinc-200/90 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-[#EAEAEF] dark:hover:bg-[#1E1E24]'
              }`}
            >
              {filter === 'ALL' ? 'All' : STATUS_LABELS[filter]}
            </button>
          ))}
        </div>
      </div>

      {/* Assign Task Form for Admin & Manager */}
      {canManageTasks && (
        <form
          onSubmit={handleAssignSubmit}
          className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-amber-300/70 dark:border-amber-800/70 p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#B45309] dark:text-amber-400" />
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
              Assign Task (Starts in To Do)
            </h3>
          </div>

          {error && (
            <p className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}
          {feedback && (
            <p className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 rounded-xl">
              {feedback}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Task title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            />
            <select
              value={assignTarget}
              onChange={(e) => setAssignTarget(e.target.value)}
              className="px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            >
              <option value="ALL_EMPLOYEES">
                Everyone ({employees.length || users.length} employees)
              </option>
              {users.map((u) => (
                <option key={u.id} value={u.fullName}>
                  {u.fullName} ({u.role})
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            >
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              aria-label="Due date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            />
            <input
              type="text"
              placeholder="Task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 text-white text-sm font-semibold shadow-sm"
            >
              <Plus className="w-4 h-4" />
              {submitting ? 'Assigning...' : 'Assign Task'}
            </button>
          </div>
        </form>
      )}

      {/* Task List Table */}
      <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EFEFF2] dark:bg-[#1C1C20] border-b border-zinc-200 dark:border-zinc-800 text-xs uppercase text-zinc-500 dark:text-zinc-400">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Task</th>
                <th className="px-5 py-3.5 font-semibold">Project</th>
                <th className="px-5 py-3.5 font-semibold">Assignee</th>
                <th className="px-5 py-3.5 font-semibold">Priority</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {visibleTasks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-zinc-500 dark:text-zinc-400">
                    No tasks found for this filter.
                  </td>
                </tr>
              ) : (
                visibleTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-[#F4F4F5]/70 dark:hover:bg-zinc-800/40">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-zinc-900 dark:text-white">{task.title}</div>
                      {task.description && (
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{task.description}</div>
                      )}
                      {task.dueDate && (
                        <div className="text-[11px] text-[#B45309] dark:text-amber-400 font-medium mt-0.5">
                          Due: {task.dueDate}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-600 dark:text-zinc-300">{task.project}</td>
                    <td className="px-5 py-3.5 text-zinc-700 dark:text-zinc-200 font-medium">{task.assignee}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                      {task.priority}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          STATUS_STYLES[task.status] || STATUS_STYLES.TO_DO
                        }`}
                      >
                        {STATUS_LABELS[task.status] || task.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {task.status !== 'IN_PROGRESS' && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(task.id, 'IN_PROGRESS')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-semibold"
                          >
                            <Clock className="w-3 h-3" />
                            In Progress
                          </button>
                        )}
                        {task.status !== 'DONE' && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(task.id, 'DONE')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Completed
                          </button>
                        )}
                        {canManageTasks && (
                          <button
                            type="button"
                            onClick={() => handleDelete(task)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
