import React, { useState } from 'react';
import { CheckCircle2, FolderKanban, Plus, Trash2, Users } from 'lucide-react';

const STATUS_BADGE = {
  ACTIVE: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/80',
  PLANNED: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/80',
  COMPLETED: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80',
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
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Projects</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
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
            className="inline-flex items-center gap-1.5 self-start px-3.5 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-sm text-emerald-800 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      {showForm && canManageProjects && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-amber-300/70 dark:border-amber-800/70 p-4 sm:p-5 space-y-3 shadow-sm"
        >
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Create New Project</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Project name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            />
            <input
              type="text"
              placeholder="Team (e.g. Frontend, Backend)"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Project description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-zinc-900 dark:text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-600/30 focus:border-amber-600"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-sm font-semibold shadow-sm"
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
              className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 shadow-sm hover:shadow-md hover:border-amber-500/40 transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#18181B] dark:bg-[#222226] text-amber-400 border border-zinc-700/50 flex items-center justify-center shrink-0">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-zinc-900 dark:text-white">{project.name}</h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">Lead: {project.lead}</p>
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
                <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-3">{project.description}</p>
              </div>

              <div className="space-y-3 pt-3 border-t border-zinc-200/70 dark:border-zinc-800">
                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {project.team}
                  </span>
                  <span>
                    {doneCount}/{projectTasks.length} tasks completed ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-zinc-200/80 dark:bg-[#222226] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#B45309] via-amber-500 to-emerald-500 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {canManageProjects && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {project.status !== 'COMPLETED' ? (
                      <button
                        type="button"
                        onClick={() => onUpdateProjectStatus(project.id, 'COMPLETED')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    ) : (
                      <span className="text-[11px] text-zinc-400">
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
