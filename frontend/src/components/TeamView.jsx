import React, { useState } from 'react';
import {
  Check,
  Clock,
  KeyRound,
  Lock,
  ShieldCheck,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';

const ROLE_STYLES = {
  ADMIN: 'bg-slate-800 dark:bg-slate-700 text-white',
  MANAGER: 'bg-teal-700 text-white',
  EMPLOYEE: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300',
};

export default function TeamView({
  users,
  currentUser,
  onAddUser,
  onChangeUserRole,
  onDecideApproval,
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
  const isManager = currentUser.role === 'MANAGER';
  const canManageTeam = isAdmin || isManager;

  const approvedUsers = users.filter((u) => (u.accountStatus || 'APPROVED') === 'APPROVED');
  const pendingUsers = users.filter((u) => u.accountStatus === 'PENDING');
  const adminCount = approvedUsers.filter((u) => u.role === 'ADMIN').length;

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
      const targetRole = isAdmin ? role : 'EMPLOYEE';
      const created = await onAddUser({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        team: team.trim() || 'Engineering',
        role: targetRole,
      });
      setFeedback(`Added ${created.fullName} (${created.role}) to the workspace.`);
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

  const handleApproval = async (member, decision) => {
    if (!canManageTeam) return;
    setFeedback('');
    setError('');
    try {
      await onDecideApproval(member.id, decision);
      setFeedback(
        decision === 'APPROVED'
          ? `Approved ${member.fullName} (${member.email}). They can now sign in.`
          : `Declined ${member.fullName}'s account request.`
      );
    } catch (err) {
      setError(err.message || 'Could not process approval.');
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
    if (!canManageTeam) return;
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Team &amp; Role Management</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            View workspace members, approve join requests, and manage permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
              canManageTeam
                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {canManageTeam ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            {isAdmin
              ? 'Admin: Full member, role & password access'
              : isManager
              ? 'Manager: Add/remove Employees & approve requests (no role changes)'
              : 'Read-Only: Only Manager or Admin can manage members'}
          </div>

          {canManageTeam && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              {isAdmin ? 'Add Member' : 'Add Employee'}
            </button>
          )}
        </div>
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

      {/* Pending Signup Requests (Manager & Admin) */}
      {canManageTeam && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-amber-200 dark:border-amber-800/70 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-amber-50/70 dark:bg-amber-950/30 border-b border-amber-200/70 dark:border-amber-800/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pending Account Requests
              </h3>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
              {pendingUsers.length} pending
            </span>
          </div>

          {pendingUsers.length === 0 ? (
            <div className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">
              No pending signup requests right now.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {pendingUsers.map((req) => (
                <div
                  key={req.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">
                      {req.fullName}
                      <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                        ({req.email})
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Team: <strong className="text-slate-700 dark:text-slate-300">{req.team}</strong> • Requested Role: {req.role}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleApproval(req, 'APPROVED')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproval(req, 'REJECTED')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Member Form */}
      {canManageTeam && showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white dark:bg-slate-900 rounded-xl border border-teal-200 dark:border-teal-800 p-4 sm:p-5 space-y-3 shadow-sm"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {isAdmin ? 'Add New Team Member' : 'Add New Employee'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Full name *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="email"
              placeholder="Work email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="password"
              placeholder="Password (min 6 chars) *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <input
              type="text"
              placeholder="Team (e.g. Frontend)"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            {isAdmin ? (
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                <option value="EMPLOYEE">EMPLOYEE</option>
                <option value="MANAGER">MANAGER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            ) : (
              <div className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-sm flex items-center">
                EMPLOYEE (Fixed)
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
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

      {/* Active Approved Team Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Member</th>
                <th className="px-5 py-3.5 font-semibold">Email</th>
                <th className="px-5 py-3.5 font-semibold">Team</th>
                <th className="px-5 py-3.5 font-semibold">Role</th>
                {isAdmin && <th className="px-5 py-3.5 font-semibold">Change Role</th>}
                {isAdmin && <th className="px-5 py-3.5 font-semibold">Password</th>}
                {canManageTeam && <th className="px-5 py-3.5 font-semibold">Remove</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {approvedUsers.map((member) => {
                const isSelf = member.id === currentUser.id;
                const isResetting = resetUserId === member.id;
                const isLastAdmin = member.role === 'ADMIN' && adminCount <= 1;
                const canRemoveMember =
                  isAdmin
                    ? !isSelf && !isLastAdmin
                    : isManager && member.role === 'EMPLOYEE';

                return (
                  <tr key={member.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {member.fullName}
                      {isSelf && (
                        <span className="ml-2 text-[11px] font-medium text-teal-700 dark:text-teal-400">(You)</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{member.email}</td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{member.team}</td>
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
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:bg-slate-100 dark:disabled:bg-slate-800/50 disabled:text-slate-400 disabled:cursor-not-allowed text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                              className="w-28 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-teal-600"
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
                              className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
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
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            Reset
                          </button>
                        )}
                      </td>
                    )}
                    {canManageTeam && (
                      <td className="px-5 py-3.5">
                        {canRemoveMember ? (
                          <button
                            type="button"
                            onClick={() => handleRemove(member)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-semibold"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">
                            {isSelf ? 'Active You' : 'Protected'}
                          </span>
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
