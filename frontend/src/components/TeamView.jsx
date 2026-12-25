import React, { useState } from 'react';
import { KeyRound, Lock, ShieldCheck, UserMinus, UserPlus } from 'lucide-react';

const ROLE_STYLES = {
  ADMIN: 'bg-slate-900 text-white',
  MANAGER: 'bg-teal-700 text-white',
  EMPLOYEE: 'bg-amber-100 text-amber-800',
};

export default function TeamView({
  users,
  currentUser,
  onAddUser,
  onChangeUserRole,
  onResetPassword,
  onRemoveUser,
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [team, setTeam] = useState('Engineering');
  const [role, setRole] = useState('EMPLOYEE');
  const [submitting, setSubmitting] = useState(false);
  const [resetUserId, setResetUserId] = useState(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const isAdmin = currentUser.role === 'ADMIN';
  const adminCount = users.filter((u) => u.role === 'ADMIN').length;

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    setFeedback('');
    setSubmitting(true);
    try {
      const created = await onAddUser({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        team: team.trim() || 'Engineering',
        role,
      });
      setFeedback(`Added ${created.fullName} (${created.role}) with their own password.`);
      setFullName('');
      setEmail('');
      setPassword('');
      setTeam('Engineering');
      setRole('EMPLOYEE');
      setShowAddForm(false);
    } catch (err) {
      setError(err.message || 'Could not add team member.');
    } finally {
      setSubmitting(false);
    }
  };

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

  const handleResetSave = async (member) => {
    if (!isAdmin) return;
    if (resetPasswordValue.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    setFeedback('');
    setError('');
    try {
      await onResetPassword(member.id, resetPasswordValue);
      setFeedback(`Password updated for ${member.fullName}.`);
      setResetUserId(null);
      setResetPasswordValue('');
    } catch (err) {
      setError(err.message || 'Could not reset password.');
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

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
              isAdmin
                ? 'bg-teal-50 text-teal-800 border-teal-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            {isAdmin ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            {isAdmin
              ? 'Admin Access: Add, change roles, reset passwords & remove'
              : 'Read-Only: Only Admin can manage members & passwords'}
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Add Member
            </button>
          )}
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

      {isAdmin && showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white rounded-xl border border-teal-200 p-4 sm:p-5 space-y-3 shadow-sm"
        >
          <h3 className="text-sm font-bold text-slate-900">Add New Team Member</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Full name *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="email"
              placeholder="Work email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="password"
              placeholder="Password (min 6 chars) *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              placeholder="Team (e.g. Frontend)"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="EMPLOYEE">EMPLOYEE</option>
              <option value="MANAGER">MANAGER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold"
            >
              {submitting ? 'Adding...' : 'Save Member'}
            </button>
          </div>
        </form>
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
                {isAdmin && <th className="px-5 py-3.5 font-semibold">Password</th>}
                {isAdmin && <th className="px-5 py-3.5 font-semibold">Remove</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((member) => {
                const isSelf = member.id === currentUser.id;
                const isResetting = resetUserId === member.id;
                const isLastAdmin = member.role === 'ADMIN' && adminCount <= 1;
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
                        <div className="flex flex-col gap-1">
                          <select
                            aria-label={`Change role for ${member.fullName}`}
                            value={member.role}
                            disabled={isLastAdmin}
                            title={
                              isLastAdmin
                                ? 'Promote another member to Admin before changing this role'
                                : 'Change role'
                            }
                            onChange={(e) => handleRoleSelect(member, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
                          >
                            <option value="ADMIN">ADMIN</option>
                            <option value="MANAGER">MANAGER</option>
                            <option value="EMPLOYEE">EMPLOYEE</option>
                          </select>
                          {isLastAdmin && (
                            <span className="text-[10px] text-slate-400">
                              Need 1+ other Admin to change
                            </span>
                          )}
                        </div>
                      </td>
                    )}
                    {isAdmin && (
                      <td className="px-5 py-3.5">
                        {isResetting ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="password"
                              placeholder="New pass (6+)"
                              value={resetPasswordValue}
                              onChange={(e) => setResetPasswordValue(e.target.value)}
                              className="w-28 px-2 py-1 rounded border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-teal-600"
                            />
                            <button
                              type="button"
                              onClick={() => handleResetSave(member)}
                              className="px-2 py-1 rounded bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setResetUserId(null);
                                setResetPasswordValue('');
                              }}
                              className="px-2 py-1 rounded border border-slate-300 text-xs text-slate-600"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setResetUserId(member.id);
                              setResetPasswordValue('');
                              setError('');
                              setFeedback('');
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            Reset
                          </button>
                        )}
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
