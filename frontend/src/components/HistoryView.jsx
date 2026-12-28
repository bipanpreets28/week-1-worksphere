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
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Deletion History</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Audit log of deleted tasks and deleted projects across the workspace.
          {isAdmin && ' As Admin, you can restore deleted items.'}
        </p>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">Deleted Tasks</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-white mt-1">{deletedTasks.length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <Trash2 className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase">Deleted Projects</p>
            <p className="text-3xl font-bold text-[#B45309] dark:text-amber-400 mt-1">{deletedProjects.length}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-[#B45309] dark:text-amber-400 flex items-center justify-center">
            <FolderKanban className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Deleted Tasks Table */}
      <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
          <History className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
          <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Deleted Tasks History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EFEFF2] dark:bg-[#1C1C20] border-b border-zinc-200 dark:border-zinc-800 text-xs uppercase text-zinc-500 dark:text-zinc-400">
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
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {deletedTasks.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="px-5 py-6 text-center text-zinc-500 dark:text-zinc-400">
                    No deleted tasks yet.
                  </td>
                </tr>
              ) : (
                deletedTasks.map((item, idx) => (
                  <tr key={`${item.historyId || item.id}-${idx}`} className="hover:bg-[#F4F4F5]/70 dark:hover:bg-zinc-800/40">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-zinc-900 dark:text-white">{item.title}</div>
                      {item.description && (
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{item.description}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-600 dark:text-zinc-300">{item.project || 'WorkSphere'}</td>
                    <td className="px-5 py-3.5 text-zinc-700 dark:text-zinc-200">{item.assignee}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300">{item.status}</td>
                    <td className="px-5 py-3.5 font-medium text-rose-700 dark:text-rose-400">{item.deletedBy}</td>
                    <td className="px-5 py-3.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {formatTimestamp(item.deletedAt)}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleRestoreTask(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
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
      <div className="bg-[#F7F7F9] dark:bg-[#16161A] rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
          <FolderKanban className="w-4 h-4 text-[#B45309] dark:text-amber-400" />
          <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Deleted Projects History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#EFEFF2] dark:bg-[#1C1C20] border-b border-zinc-200 dark:border-zinc-800 text-xs uppercase text-zinc-500 dark:text-zinc-400">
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
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {deletedProjects.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="px-5 py-6 text-center text-zinc-500 dark:text-zinc-400">
                    No deleted projects yet.
                  </td>
                </tr>
              ) : (
                deletedProjects.map((proj, idx) => (
                  <tr key={`${proj.historyId || proj.id}-${idx}`} className="hover:bg-[#F4F4F5]/70 dark:hover:bg-zinc-800/40">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-zinc-900 dark:text-white">{proj.name}</div>
                      {proj.description && (
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{proj.description}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-600 dark:text-zinc-300">{proj.team}</td>
                    <td className="px-5 py-3.5 text-zinc-700 dark:text-zinc-200">{proj.lead}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">{proj.status}</td>
                    <td className="px-5 py-3.5 font-medium text-rose-700 dark:text-rose-400">{proj.deletedBy}</td>
                    <td className="px-5 py-3.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {formatTimestamp(proj.deletedAt)}
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleRestoreProject(proj)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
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
