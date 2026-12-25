import React from 'react';
import { FolderKanban, History, Trash2 } from 'lucide-react';

function formatTimestamp(raw) {
  if (!raw) return 'Just now';
  try {
    return new Date(raw).toLocaleString();
  } catch {
    return String(raw);
  }
}

export default function HistoryView({ history }) {
  const deletedTasks = history?.tasks || [];
  const deletedProjects = history?.projects || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900">Deletion History</h2>
        <p className="text-sm text-slate-500">
          Audit log of deleted tasks and deleted projects across the workspace.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">Deleted Tasks</p>
            <p className="text-3xl font-bold text-slate-900 mt-1">{deletedTasks.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <Trash2 className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase">Deleted Projects</p>
            <p className="text-3xl font-bold text-teal-700 mt-1">{deletedProjects.length}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <FolderKanban className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Deleted Tasks Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <History className="w-4 h-4 text-slate-700" />
          <h3 className="font-bold text-sm text-slate-900">Deleted Tasks History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Task</th>
                <th className="px-5 py-3 font-semibold">Project</th>
                <th className="px-5 py-3 font-semibold">Assignee</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Deleted By</th>
                <th className="px-5 py-3 font-semibold">Deleted At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deletedTasks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-slate-500">
                    No deleted tasks yet.
                  </td>
                </tr>
              ) : (
                deletedTasks.map((item, idx) => (
                  <tr key={`${item.id}-${idx}`} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{item.title}</div>
                      {item.description && (
                        <div className="text-xs text-slate-500 mt-0.5">{item.description}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{item.project || 'WorkSphere'}</td>
                    <td className="px-5 py-3.5 text-slate-700">{item.assignee}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-600">{item.status}</td>
                    <td className="px-5 py-3.5 font-medium text-rose-700">{item.deletedBy}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatTimestamp(item.deletedAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deleted Projects Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <FolderKanban className="w-4 h-4 text-teal-700" />
          <h3 className="font-bold text-sm text-slate-900">Deleted Projects History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Project</th>
                <th className="px-5 py-3 font-semibold">Team</th>
                <th className="px-5 py-3 font-semibold">Lead</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Deleted By</th>
                <th className="px-5 py-3 font-semibold">Deleted At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deletedProjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-slate-500">
                    No deleted projects yet.
                  </td>
                </tr>
              ) : (
                deletedProjects.map((proj, idx) => (
                  <tr key={`${proj.id}-${idx}`} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900">{proj.name}</div>
                      {proj.description && (
                        <div className="text-xs text-slate-500 mt-0.5">{proj.description}</div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{proj.team}</td>
                    <td className="px-5 py-3.5 text-slate-700">{proj.lead}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-teal-700">{proj.status}</td>
                    <td className="px-5 py-3.5 font-medium text-rose-700">{proj.deletedBy}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatTimestamp(proj.deletedAt)}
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
