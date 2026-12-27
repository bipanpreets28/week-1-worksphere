import React from 'react';
import { BarChart3 } from 'lucide-react';

export default function ReportsView({ tasks, users, projects }) {
  const total = tasks.length;
  const toDo = tasks.filter((t) => t.status === 'TO_DO').length;
  const inProgress = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const done = tasks.filter((t) => t.status === 'DONE').length;
  const completionRate = total ? Math.round((done / total) * 100) : 0;

  const highCount = tasks.filter((t) => t.priority === 'HIGH').length;
  const medCount = tasks.filter((t) => t.priority === 'MEDIUM').length;
  const lowCount = tasks.filter((t) => t.priority === 'LOW').length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Reports &amp; Analytics</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Live delivery metrics across {projects.length} projects and {users.length} team members.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">Completion Rate</p>
          <p className="text-3xl font-bold text-teal-700 dark:text-teal-400 mt-1">{completionRate}%</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {done} of {total} tasks completed
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">To Do</p>
          <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">{toDo}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Queued for execution</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">In Progress</p>
          <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">{inProgress}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Currently active</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">High Priority</p>
          <p className="text-3xl font-bold text-rose-600 dark:text-rose-400 mt-1">{highCount}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {medCount} Medium • {lowCount} Low
          </p>
        </div>
      </div>

      {/* Team Workload Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Member Workload Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Member</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">To Do</th>
                <th className="px-5 py-3 font-semibold">In Progress</th>
                <th className="px-5 py-3 font-semibold">Completed</th>
                <th className="px-5 py-3 font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((member) => {
                const memberTasks = tasks.filter(
                  (t) => t.assignee?.toLowerCase() === member.fullName.toLowerCase()
                );
                const mTodo = memberTasks.filter((t) => t.status === 'TO_DO').length;
                const mProg = memberTasks.filter((t) => t.status === 'IN_PROGRESS').length;
                const mDone = memberTasks.filter((t) => t.status === 'DONE').length;

                return (
                  <tr key={member.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{member.fullName}</td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{member.role}</td>
                    <td className="px-5 py-3 text-slate-700 dark:text-slate-300">{mTodo}</td>
                    <td className="px-5 py-3 text-amber-700 dark:text-amber-400 font-medium">{mProg}</td>
                    <td className="px-5 py-3 text-teal-700 dark:text-teal-400 font-medium">{mDone}</td>
                    <td className="px-5 py-3 font-bold text-slate-900 dark:text-white">{memberTasks.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
