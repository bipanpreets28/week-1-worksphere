import React, { useState } from 'react';
import { Lock, ShieldCheck, UserMinus } from 'lucide-react';

const ROLE_STYLES = {
  ADMIN: 'bg-slate-900 text-white',
  MANAGER: 'bg-teal-700 text-white',
  EMPLOYEE: 'bg-amber-100 text-amber-800',
};

export default function TeamView({
  users,
  currentUser,
  onChangeUserRole,
  onRemoveUser,
}) {
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const isAdmin = currentUser.role === 'ADMIN';

  const handleRoleSelect = async (user, nextRole) => {
    if (!isAdmin || user.role === nextRole) return;
    setFeedback('');
    setError('');
    try {
      await onChangeUserRole(user.id, nextRole);
      setFeedback(`Updated ${user.fullName}'s role to ${nextRole}.`);
    } catch (err) {
      setError(err.message || 'Failed to update role.');
    }
  };

  const handleRemove = async (member) => {
    if (!isAdmin) return;
    setFeedback('');
    setError('');
    try {
      await onRemoveUser(member.id);
      setFeedback(`Removed ${member.fullName} from the workspace.`);
    } catch (err) {
      setError(err.message || 'Could not remove team member.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Team &amp; Role Management</h2>
          <p className="text-sm text-slate-500">
            View workspace members, teams, and role permissions.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
            isAdmin
              ? 'bg-teal-50 text-teal-800 border-teal-200'
              : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          {isAdmin
            ? 'Admin Access: Change roles or remove members'
            : 'Read-Only: Only Admin can change roles or remove members'}
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-lg bg-teal-50 border border-teal-200 px-4 py-2.5 text-sm text-teal-800">
          {feedback}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Member</th>
                <th className="px-5 py-3.5 font-semibold">Email</th>
                <th className="px-5 py-3.5 font-semibold">Team</th>
                <th className="px-5 py-3.5 font-semibold">Role</th>
                {isAdmin && <th className="px-5 py-3.5 font-semibold">Change Role</th>}
                {isAdmin && <th className="px-5 py-3.5 font-semibold">Remove</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((member) => {
                const isSelf = member.id === currentUser.id;
                return (
                  <tr key={member.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {member.fullName}
                      {isSelf && (
                        <span className="ml-2 text-[11px] font-medium text-teal-700">(You)</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{member.email}</td>
                    <td className="px-5 py-3.5 text-slate-600">{member.team}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          ROLE_STYLES[member.role] || ROLE_STYLES.EMPLOYEE
                        }`}
                      >
                        {member.role}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        <select
                          aria-label={`Change role for ${member.fullName}`}
                          value={member.role}
                          onChange={(e) => handleRoleSelect(member, e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="MANAGER">MANAGER</option>
                          <option value="EMPLOYEE">EMPLOYEE</option>
                        </select>
                      </td>
                    )}
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        {isSelf ? (
                          <span className="text-xs text-slate-400">Active Admin</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleRemove(member)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        )}
                      </td>
                    )}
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
