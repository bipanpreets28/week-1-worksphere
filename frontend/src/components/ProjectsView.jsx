import React, { useState } from 'react';
import { FolderKanban, Plus, Users } from 'lucide-react';

const STATUS_BADGE = {
  ACTIVE: 'bg-teal-50 text-teal-700 border-teal-200',
  PLANNED: 'bg-amber-50 text-amber-700 border-amber-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function ProjectsView({ projects, tasks, currentUser, onCreateProject }) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [team, setTeam] = useState('Engineering');
  const [error, setError] = useState('');

  const canManageProjects = currentUser.role === 'ADMIN' || currentUser.role === 'MANAGER';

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

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Projects</h2>
          <p className="text-sm text-slate-500">
            Track active enterprise projects, leads, and task completion progress.
          </p>
        </div>
        {canManageProjects && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 self-start px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        )}
      </div>

      {showForm && canManageProjects && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-teal-200 p-4 sm:p-5 space-y-3 shadow-sm"
        >
          <h3 className="text-sm font-bold text-slate-900">Create New Project</h3>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Project name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              placeholder="Team (e.g. Frontend, Backend)"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Project description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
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

          return (
            <div
              key={project.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <FolderKanban className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{project.name}</h3>
                      <p className="text-xs text-slate-500">Lead: {project.lead}</p>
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
                <p className="text-sm text-slate-600 mt-3">{project.description}</p>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {project.team}
                  </span>
                  <span>
                    {doneCount}/{projectTasks.length} tasks completed ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-600 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
