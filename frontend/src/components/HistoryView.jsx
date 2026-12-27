import React, { useState } from 'react';
import { FolderKanban, History, RotateCcw, Trash2 } from 'lucide-react';

function formatTimestamp(raw) {
  if (!raw) return 'Just now';
  try {
    return new Date(raw).toLocaleString();
  } catch {
    return String(raw);
  }
}

export default function HistoryView({
  history,
  currentUser,
  onRestoreTask,
  onRestoreProject,
}) {
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const deletedTasks = history?.tasks || [];
  const deletedProjects = history?.projects || [];
  const isAdmin = currentUser?.role === 'ADMIN';

  const handleRestoreTask = async (item) => {
    setFeedback('');
    setError('');
    try {
      await onRestoreTask(item);
      setFeedback(`Restored task "${item.title}" back to your board.`);
    } catch (err) {
      setError(err.message || 'Could not restore task.');
    }
  };

  const handleRestoreProject = async (proj) => {
    setFeedback('');
    setError('');
    try {
      await onRestoreProject(proj);
      setFeedback(`Restored project "${proj.name}" back to Projects.`);
    } catch (err) {
      setError(err.message || 'Could not restore project.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Deletion History</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Audit log of deleted tasks and deleted projects across the workspace.
          {isAdmin && ' As Admin, you can restore deleted items.'}
        </p>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Deleted Tasks</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{deletedTasks.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <Trash2 className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Deleted Projects</p>
            <p className="text-3xl font-bold text-teal-700 dark:text-teal-400 mt-1">{deletedProjects.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 flex items-center justify-center">
            <FolderKanban className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Deleted Tasks Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <History className="w-4 h-4 text-slate-700 dark:text-slate-300" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Deleted Tasks History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Task</th>
                <th className="px-5 py-3 font-semibold">Project</th>
                <th className="px-5 py-3 font-semibold">Assignee</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Deleted By</th>
                <th className="px-5 py-3 font-semibold">Deleted At</th>
                {isAdmin && <th className="px-5 py-3 font-semibold">Restore</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {deletedTasks.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="px-5 py-6 text-center text-slate-500 dark:text-slate-400">
                    No deleted tasks yet.
                  </td>
                </tr>
              ) : (
                deletedTasks.map((item, idx) => (
                  <tr key={`${item.historyId || item.id}-${idx}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-white">{item.title}</div>
                      {item.description && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.description}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{item.project || 'WorkSphere'}</td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200">{item.assignee}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-600 dark:text-slate-300">{item.status}</td>
                    <td className="px-5 py-3.5 font-medium text-rose-700 dark:text-rose-400">{item.deletedBy}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatTimestamp(item.deletedAt)}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleRestoreTask(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 text-xs font-semibold"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deleted Projects Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <FolderKanban className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Deleted Projects History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Project</th>
                <th className="px-5 py-3 font-semibold">Team</th>
                <th className="px-5 py-3 font-semibold">Lead</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Deleted By</th>
                <th className="px-5 py-3 font-semibold">Deleted At</th>
                {isAdmin && <th className="px-5 py-3 font-semibold">Restore</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {deletedProjects.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="px-5 py-6 text-center text-slate-500 dark:text-slate-400">
                    No deleted projects yet.
                  </td>
                </tr>
              ) : (
                deletedProjects.map((proj, idx) => (
                  <tr key={`${proj.historyId || proj.id}-${idx}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-white">{proj.name}</div>
                      {proj.description && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{proj.description}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{proj.team}</td>
                    <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200">{proj.lead}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-teal-700 dark:text-teal-400">{proj.status}</td>
                    <td className="px-5 py-3.5 font-medium text-rose-700 dark:text-rose-400">{proj.deletedBy}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatTimestamp(proj.deletedAt)}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleRestoreProject(proj)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 text-xs font-semibold"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore
                        </button>
                      </td>
                    )}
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
