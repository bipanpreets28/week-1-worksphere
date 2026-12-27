import React, { useState } from 'react';
import { CheckCircle2, FolderKanban, Plus, Trash2, Users } from 'lucide-react';

const STATUS_BADGE = {
  ACTIVE: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  PLANNED: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  COMPLETED: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
};

export default function ProjectsView({
  projects,
  tasks,
  currentUser,
  onCreateProject,
  onUpdateProjectStatus,
  onDeleteProject,
}) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [team, setTeam] = useState('Engineering');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const isAdmin = currentUser.role === 'ADMIN';
  const isManager = currentUser.role === 'MANAGER';
  const canManageProjects = isAdmin || isManager;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }
    setError('');
    await onCreateProject({
      name: name.trim(),
      description: description.trim(),
      status: 'ACTIVE',
      lead: currentUser.fullName,
      team: team.trim() || 'Engineering',
    });
    setName('');
    setDescription('');
    setShowForm(false);
  };

  const handleDelete = async (project) => {
    setFeedback('');
    setError('');
    try {
      await onDeleteProject(project.id);
      setFeedback(`Deleted project "${project.name}" and saved it to History.`);
    } catch (err) {
      setError(err.message || 'Could not delete project.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Projects</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Full access: create, complete, or delete any project.'
              : isManager
              ? 'Create projects, mark them completed, and delete completed projects to History.'
              : 'View active and completed enterprise projects.'}
          </p>
        </div>
        {canManageProjects && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 self-start px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-rose-950/60 border border-red-200 dark:border-rose-800 px-4 py-2.5 text-sm text-red-700 dark:text-rose-300">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 px-4 py-2.5 text-sm text-teal-800 dark:text-teal-300">
          {feedback}
        </div>
      )}

      {showForm && canManageProjects && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 rounded-xl border border-teal-200 dark:border-teal-800 p-4 sm:p-5 space-y-3 shadow-sm"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Create New Project</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Project name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              placeholder="Team (e.g. Frontend, Backend)"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Project description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold"
            >
              Save Project
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((project) => {
          const projectTasks = tasks.filter(
            (t) => (t.project || '').toLowerCase() === project.name.toLowerCase()
          );
          const doneCount = projectTasks.filter((t) => t.status === 'DONE').length;
          const pct = projectTasks.length
            ? Math.round((doneCount / projectTasks.length) * 100)
            : project.status === 'COMPLETED'
            ? 100
            : 0;

          const canDeleteProject =
            isAdmin || (isManager && project.status === 'COMPLETED');

          return (
            <div
              key={project.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">{project.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Lead: {project.lead}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                      STATUS_BADGE[project.status] || STATUS_BADGE.ACTIVE
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">{project.description}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {project.team}
                  </span>
                  <span>
                    {doneCount}/{projectTasks.length} tasks completed ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-600 to-emerald-500 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {canManageProjects && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {project.status !== 'COMPLETED' ? (
                      <button
                        type="button"
                        onClick={() => onUpdateProjectStatus(project.id, 'COMPLETED')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Completed
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        Ready to archive / delete
                      </span>
                    )}

                    {canDeleteProject ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Complete project to delete
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
