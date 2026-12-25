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
        <h2 className="text-lg font-bold text-slate-900">Reports &amp; Analytics</h2>
        <p className="text-sm text-slate-500">
          Live delivery metrics across {projects.length} projects and {users.length} team members.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase">Completion Rate</p>
          <p className="text-3xl font-bold text-teal-700 mt-1">{completionRate}%</p>
          <p className="text-xs text-slate-500 mt-1">
            {done} of {total} tasks completed
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase">To Do</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{toDo}</p>
          <p className="text-xs text-slate-500 mt-1">Queued for execution</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase">In Progress</p>
          <p className="text-3xl font-bold text-amber-600 mt-1">{inProgress}</p>
          <p className="text-xs text-slate-500 mt-1">Currently active</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase">High Priority</p>
          <p className="text-3xl font-bold text-rose-600 mt-1">{highCount}</p>
          <p className="text-xs text-slate-500 mt-1">
            {medCount} Medium • {lowCount} Low
          </p>
        </div>
      </div>

      {/* Team Workload Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-teal-700" />
          <h3 className="font-bold text-sm text-slate-900">Member Workload Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Member</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">To Do</th>
                <th className="px-5 py-3 font-semibold">In Progress</th>
                <th className="px-5 py-3 font-semibold">Completed</th>
                <th className="px-5 py-3 font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((member) => {
                const memberTasks = tasks.filter(
                  (t) => t.assignee?.toLowerCase() === member.fullName.toLowerCase()
                );
                const mTodo = memberTasks.filter((t) => t.status === 'TO_DO').length;
                const mProg = memberTasks.filter((t) => t.status === 'IN_PROGRESS').length;
                const mDone = memberTasks.filter((t) => t.status === 'DONE').length;

                return (
                  <tr key={member.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-slate-900">{member.fullName}</td>
                    <td className="px-5 py-3 text-slate-600">{member.role}</td>
                    <td className="px-5 py-3 text-slate-700">{mTodo}</td>
                    <td className="px-5 py-3 text-amber-700 font-medium">{mProg}</td>
                    <td className="px-5 py-3 text-teal-700 font-medium">{mDone}</td>
                    <td className="px-5 py-3 font-bold text-slate-900">{memberTasks.length}</td>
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
