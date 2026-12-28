import React, { useState } from 'react';
import {
  Award,
  Check,
  Clock,
  Copy,
  Download,
  Edit3,
  FolderKanban,
  KeyRound,
  Lock,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

const ROLE_STYLES = {
  ADMIN: 'bg-slate-800 dark:bg-slate-700 text-white',
  MANAGER: 'bg-teal-700 text-white',
  EMPLOYEE: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300',
};

function downloadTeamBriefFile(team, memberObjects, assignedProject) {
  const lines = [
    `WORKSPHERE — PROJECT TEAM BRIEF`,
    `========================================`,
    `Team Name:       ${team.name}`,
    `Department:      ${team.department || 'Engineering'}`,
    `Created By:      ${team.createdBy || 'Manager'}`,
    `Team Lead:       ${team.leadName} (${team.leadEmail})`,
    `Assigned Project:${team.assignedProjectName ? ` ${team.assignedProjectName}` : ' None assigned'}${
      assignedProject ? ` [${assignedProject.status}]` : ''
    }`,
    ``,
    `SHARED PROJECT NOTES / DETAILS`,
    `----------------------------------------`,
    team.sharedBrief ? team.sharedBrief : 'No additional project notes shared yet.',
    ``,
    `TEAM MEMBERS (${memberObjects.length})`,
    `----------------------------------------`,
    ...memberObjects.map(
      (m) =>
        `- ${m.fullName} | ${m.email} | ${m.role}${
          m.email.toLowerCase() === team.leadEmail.toLowerCase() ? ' [TEAM LEAD]' : ''
        }`
    ),
    ``,
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = `${team.name}-${team.assignedProjectName || 'brief'}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `${safeName}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function TeamView({
  users,
  teams = [],
  projects = [],
  currentUser,
  onAddUser,
  onChangeUserRole,
  onDecideApproval,
  onResetPassword,
  onRemoveUser,
  onCreateTeam,
  onUpdateTeam,
  onDeleteTeam,
}) {
  const [subTab, setSubTab] = useState('squads');
  const [copiedEmail, setCopiedEmail] = useState('');

  // Manager Create / Edit Team State
  const [showTeamForm, setShowTeamForm] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState(null);
  const [teamName, setTeamName] = useState('');
  const [teamDept, setTeamDept] = useState('Engineering');
  const [selectedEmails, setSelectedEmails] = useState([]);
  const [leadEmail, setLeadEmail] = useState('');
  const [assignedProjectId, setAssignedProjectId] = useState('');
  const [sharedBrief, setSharedBrief] = useState('');
  const [teamSubmitting, setTeamSubmitting] = useState(false);

  // Member Directory & Approval State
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
  const approvedEmployees = approvedUsers.filter((u) => u.role === 'EMPLOYEE');
  const pendingUsers = users.filter((u) => u.accountStatus === 'PENDING');
  const adminCount = approvedUsers.filter((u) => u.role === 'ADMIN').length;

  const sortedTeams = [...teams].sort((a, b) => {
    const aIsMine = (a.memberEmails || []).some(
      (em) => em.toLowerCase() === currentUser.email.toLowerCase()
    );
    const bIsMine = (b.memberEmails || []).some(
      (em) => em.toLowerCase() === currentUser.email.toLowerCase()
    );
    if (aIsMine === bIsMine) return 0;
    return aIsMine ? -1 : 1;
  });

  const openNewTeamForm = () => {
    setEditingTeamId(null);
    setTeamName('');
    setTeamDept('Engineering');
    const defaults = approvedEmployees.slice(0, 2).map((u) => u.email);
    setSelectedEmails(defaults);
    setLeadEmail(defaults[0] || '');
    setAssignedProjectId(projects[0]?.id ? String(projects[0].id) : '');
    setSharedBrief('');
    setError('');
    setFeedback('');
    setShowTeamForm(true);
  };

  const openEditTeamForm = (targetTeam) => {
    setEditingTeamId(targetTeam.id);
    setTeamName(targetTeam.name || '');
    setTeamDept(targetTeam.department || 'Engineering');
    setSelectedEmails(targetTeam.memberEmails || []);
    setLeadEmail(targetTeam.leadEmail || (targetTeam.memberEmails || [])[0] || '');
    setAssignedProjectId(targetTeam.assignedProjectId ? String(targetTeam.assignedProjectId) : '');
    setSharedBrief(targetTeam.sharedBrief || '');
    setError('');
    setFeedback('');
    setShowTeamForm(true);
  };

  const toggleMemberSelection = (memberEmail) => {
    const lower = memberEmail.toLowerCase();
    setSelectedEmails((prev) => {
      const exists = prev.some((e) => e.toLowerCase() === lower);
      const next = exists
        ? prev.filter((e) => e.toLowerCase() !== lower)
        : [...prev, memberEmail];
      if (!next.some((e) => e.toLowerCase() === leadEmail.toLowerCase())) {
        setLeadEmail(next[0] || '');
      }
      return next;
    });
  };

  const handleTeamSubmit = async (e) => {
    e.preventDefault();
    if (!isManager) return;
    if (!teamName.trim()) {
      setError('Team name is required.');
      return;
    }
    if (selectedEmails.length === 0) {
      setError('Please select at least one employee for this team.');
      return;
    }
    if (!leadEmail) {
      setError('Please choose who will lead this team.');
      return;
    }
    setError('');
    setFeedback('');
    setTeamSubmitting(true);
    try {
      const payload = {
        name: teamName.trim(),
        department: teamDept.trim() || 'Engineering',
        memberEmails: selectedEmails,
        leadEmail,
        assignedProjectId: assignedProjectId ? Number(assignedProjectId) : null,
        sharedBrief: sharedBrief.trim(),
      };
      if (editingTeamId) {
        await onUpdateTeam(editingTeamId, payload);
        setFeedback(`Updated team "${payload.name}" and its project brief.`);
      } else {
        await onCreateTeam(payload);
        setFeedback(`Created team "${payload.name}" led by ${leadEmail}.`);
      }
      setShowTeamForm(false);
      setEditingTeamId(null);
    } catch (err) {
      setError(err.message || 'Could not save team.');
    } finally {
      setTeamSubmitting(false);
    }
  };

  const handleDeleteTeam = async (targetTeam) => {
    if (!isManager) return;
    setError('');
    setFeedback('');
    try {
      await onDeleteTeam(targetTeam.id);
      setFeedback(`Deleted team "${targetTeam.name}".`);
    } catch (err) {
      setError(err.message || 'Could not delete team.');
    }
  };

  const handleCopyEmail = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedEmail(value);
      setTimeout(() => setCopiedEmail(''), 1800);
    } catch {
      setCopiedEmail('');
    }
  };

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
      {/* Header + Sub-tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Team &amp; Project Collaboration
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Organize project squads, assign team leads, share project notes, and manage members.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 self-start">
          <button
            type="button"
            onClick={() => {
              setSubTab('squads');
              setError('');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'squads'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Project Teams ({teams.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('members');
              setError('');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              subTab === 'members'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Members &amp; Approvals
            {canManageTeam && pendingUsers.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950">
                {pendingUsers.length}
              </span>
            )}
          </button>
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

      {/* SUB-TAB 1: PROJECT TEAMS & BRIEFS */}
      {subTab === 'squads' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                isManager
                  ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              {isManager ? <ShieldCheck className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              {isManager
                ? 'Manager Access: Create teams, pick team leads, assign projects & share briefs'
                : isAdmin
                ? 'Admin View-Only: Inspect teams, leads, and briefs created by Managers'
                : 'Reach out to teammates or download your team project brief'}
            </div>

            {isManager && (
              <button
                type="button"
                onClick={openNewTeamForm}
                className="inline-flex items-center gap-1.5 self-start px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Create Team
              </button>
            )}
          </div>

          {/* Manager Create / Edit Team Form */}
          {isManager && showTeamForm && (
            <form
              onSubmit={handleTeamSubmit}
              className="bg-white dark:bg-slate-900 rounded-xl border border-teal-200 dark:border-teal-800 p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {editingTeamId ? 'Edit Team & Project Brief' : 'Create Employee Team'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowTeamForm(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Team name (e.g. Frontend Squad) *"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                <input
                  type="text"
                  placeholder="Department (e.g. Frontend)"
                  value={teamDept}
                  onChange={(e) => setTeamDept(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                <select
                  value={assignedProjectId}
                  onChange={(e) => setAssignedProjectId(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="">-- Assign Project (Optional) --</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name} ({proj.status})
                    </option>
                  ))}
                </select>
              </div>

              {/* Select Employees */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-2">
                  1. Select Employees for This Team *
                </p>
                {approvedEmployees.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No approved employees available yet. Approve or add an employee first.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {approvedEmployees.map((emp) => {
                      const checked = selectedEmails.some(
                        (e) => e.toLowerCase() === emp.email.toLowerCase()
                      );
                      return (
                        <label
                          key={emp.id}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                            checked
                              ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-400 dark:border-teal-600 text-slate-900 dark:text-white'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleMemberSelection(emp.email)}
                            className="accent-teal-600"
                          />
                          <span className="font-semibold truncate">{emp.fullName}</span>
                          <span className="text-[11px] text-slate-400 ml-auto truncate">
                            {emp.team}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Choose Team Lead */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5">
                  2. Choose Team Lead (from selected members) *
                </label>
                <select
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full sm:w-80 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {selectedEmails.length === 0 ? (
                    <option value="">Select members above first</option>
                  ) : (
                    selectedEmails.map((memberEmail) => {
                      const person = approvedUsers.find(
                        (u) => u.email.toLowerCase() === memberEmail.toLowerCase()
                      );
                      return (
                        <option key={memberEmail} value={memberEmail}>
                          {person ? `${person.fullName} (${person.email})` : memberEmail}
                        </option>
                      );
                    })
                  )}
                </select>
              </div>

              {/* Share Project Brief */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5">
                  3. Share Project Details / Notes for This Team
                </label>
                <textarea
                  rows={3}
                  placeholder="Share goals, sprint deliverables, links, or instructions about the project..."
                  value={sharedBrief}
                  onChange={(e) => setSharedBrief(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTeamForm(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={teamSubmitting}
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold"
                >
                  {teamSubmitting
                    ? 'Saving...'
                    : editingTeamId
                    ? 'Update Team'
                    : 'Save Team'}
                </button>
              </div>
            </form>
          )}

          {/* Team Cards Grid */}
          {sortedTeams.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No project teams created yet.
              {isManager && ' Click "Create Team" above to group employees and assign a project.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {sortedTeams.map((t) => {
                const memberObjects = (t.memberEmails || [])
                  .map((em) =>
                    users.find((u) => u.email.toLowerCase() === em.toLowerCase()) || {
                      id: em,
                      fullName: em,
                      email: em,
                      role: 'EMPLOYEE',
                    }
                  );
                const assignedProj = projects.find(
                  (p) => p.id === t.assignedProjectId || p.name === t.assignedProjectName
                );
                const isMyTeam = (t.memberEmails || []).some(
                  (em) => em.toLowerCase() === currentUser.email.toLowerCase()
                );

                return (
                  <div
                    key={t.id}
                    className={`bg-white dark:bg-slate-900 rounded-xl border p-5 shadow-sm flex flex-col justify-between gap-4 ${
                      isMyTeam
                        ? 'border-teal-400 dark:border-teal-600'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Card Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                              {t.name}
                            </h3>
                            {isMyTeam && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
                                Your Team
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {t.department} • Created by {t.createdBy || 'Manager'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => downloadTeamBriefFile(t, memberObjects, assignedProj)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
                            title="Download & save team project brief"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Save / Download
                          </button>

                          {isManager && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditTeamForm(t)}
                                className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                title="Edit team"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTeam(t)}
                                className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                                title="Delete team"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Assigned Project & Team Lead Pills */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-3 py-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                            Team Lead
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                            <Award className="w-3.5 h-3.5 text-amber-500" />
                            {t.leadName}
                          </span>
                        </div>
                        <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-3 py-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                            Assigned Project
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-300 mt-0.5">
                            <FolderKanban className="w-3.5 h-3.5" />
                            {t.assignedProjectName || 'No project assigned'}
                          </span>
                        </div>
                      </div>

                      {/* Shared Project Brief */}
                      <div className="rounded-lg bg-teal-50/50 dark:bg-teal-950/25 border border-teal-200/70 dark:border-teal-900/60 p-3">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-teal-800 dark:text-teal-300 block mb-1">
                          Shared Project Info
                        </span>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                          {t.sharedBrief || 'Manager has not shared notes for this project yet.'}
                        </p>
                      </div>

                      {/* Team Members + Reach Out */}
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 block mb-2">
                          Team Members ({memberObjects.length}) — Reach Out
                        </span>
                        <div className="space-y-2">
                          {memberObjects.map((m) => {
                            const isLead =
                              m.email.toLowerCase() === (t.leadEmail || '').toLowerCase();
                            const isCopied = copiedEmail === m.email;
                            return (
                              <div
                                key={m.email}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-3 py-2"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                      {m.fullName}
                                    </span>
                                    {isLead && (
                                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                                        Lead
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                    {m.email}
                                  </p>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <a
                                    href={`mailto:${m.email}?subject=${encodeURIComponent(
                                      `[WorkSphere - ${t.name}] ${t.assignedProjectName || 'Project Sync'}`
                                    )}`}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/60 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 text-[11px] font-semibold"
                                  >
                                    <Mail className="w-3 h-3" />
                                    Email
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyEmail(m.email)}
                                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold"
                                  >
                                    <Copy className="w-3 h-3" />
                                    {isCopied ? 'Copied!' : 'Copy'}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: MEMBERS, ROLE PERMISSIONS & SIGNUP APPROVALS */}
      {subTab === 'members' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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
                className="inline-flex items-center gap-1.5 self-start px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
              >
                <UserPlus className="w-4 h-4" />
                {isAdmin ? 'Add Member' : 'Add Employee'}
              </button>
            )}
          </div>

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
      )}
    </div>
  );
}
