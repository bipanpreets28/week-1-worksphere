import React, { useEffect, useState } from 'react';
import LoginPage from './components/LoginPage';
import DashboardPage from './components/DashboardPage';
import { isWorkspaceEmail, REQUIRED_EMAIL_DOMAIN } from './utils/workspaceEmail';
import {
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_TEAMS,
  INITIAL_USERS,
} from './data/mockData';
import {
  changeOwnPasswordInApi,
  createProjectInApi,
  createTaskInApi,
  createTeamInApi,
  createUserInApi,
  decideUserApprovalInApi,
  deleteProjectInApi,
  deleteTaskInApi,
  deleteTeamInApi,
  fetchWorkspaceData,
  loginWithApi,
  registerWithApi,
  removeUserInApi,
  resetUserPasswordInApi,
  restoreProjectFromHistoryInApi,
  restoreTaskFromHistoryInApi,
  updateProjectStatusInApi,
  updateTaskStatusInApi,
  updateTeamInApi,
  updateUserRoleInApi,
} from './services/taskApi';

const SESSION_STORAGE_KEY = 'worksphere_session_user';
const THEME_STORAGE_KEY = 'worksphere_theme';

function loadSavedUser() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isWorkspaceEmail(parsed?.email) ? parsed : null;
  } catch {
    return null;
  }
}

function saveSessionUser(user) {
  try {
    if (!user) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    const { demoPassword, ...safeUser } = user;
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
  } catch {
    // Ignore storage quota errors
  }
}

function loadSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

export default function App() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [history, setHistory] = useState({ tasks: [], projects: [] });
  const [apiConnected, setApiConnected] = useState(false);
  const [currentUser, setCurrentUser] = useState(loadSavedUser);
  const [theme, setTheme] = useState(loadSavedTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setAndPersistUser = (userOrUpdater) => {
    setCurrentUser((prev) => {
      const next =
        typeof userOrUpdater === 'function' ? userOrUpdater(prev) : userOrUpdater;
      saveSessionUser(next);
      return next;
    });
  };

  const syncWorkspaceFromApi = async () => {
    const data = await fetchWorkspaceData();
    setTasks(data.tasks);
    setUsers(data.users);
    setProjects(data.projects);
    setTeams(data.teams || []);
    setHistory(data.history || { tasks: [], projects: [] });
    setApiConnected(true);
    setAndPersistUser((prev) => {
      if (!prev) return null;
      const fresh = data.users.find(
        (u) => u.email.toLowerCase() === prev.email.toLowerCase()
      );
      return fresh || null;
    });
    return data;
  };

  useEffect(() => {
    let mounted = true;
    fetchWorkspaceData()
      .then((data) => {
        if (!mounted) return;
        setTasks(data.tasks);
        setUsers(data.users);
        setProjects(data.projects);
        setTeams(data.teams || []);
        setHistory(data.history || { tasks: [], projects: [] });
        setApiConnected(true);
        setAndPersistUser((prev) => {
          if (!prev) return null;
          const fresh = data.users.find(
            (u) => u.email.toLowerCase() === prev.email.toLowerCase()
          );
          return fresh || null;
        });
      })
      .catch(() => {
        if (!mounted) return;
        setApiConnected(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleCreateTask = async (payload) => {
    const safePayload = { ...payload, status: 'TO_DO' };
    if (apiConnected) {
      const created = await createTaskInApi(safePayload);
      setTasks((prev) => [...prev, created]);
      return created;
    }
    const localTask = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      title: safePayload.title,
      description: safePayload.description || '',
      status: 'TO_DO',
      priority: safePayload.priority || 'MEDIUM',
      assignee: safePayload.assignee || 'Unassigned',
      project: safePayload.project || 'WorkSphere UI',
      dueDate: safePayload.dueDate || null,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setTasks((prev) => [...prev, localTask]);
    return localTask;
  };

  const handleUpdateTaskStatus = async (taskId, nextStatus) => {
    if (apiConnected) {
      const updated = await updateTaskStatusInApi(taskId, nextStatus);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      return;
    }
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );
  };

  const handleDeleteTask = async (taskId) => {
    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MANAGER') {
      throw new Error('Employees cannot delete tasks.');
    }
    if (apiConnected) {
      const record = await deleteTaskInApi(taskId, currentUser.role, currentUser.fullName);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setHistory((prev) => ({
        ...prev,
        tasks: [record, ...prev.tasks],
      }));
      return;
    }
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setHistory((prev) => ({
      ...prev,
      tasks: [
        {
          ...target,
          deletedBy: currentUser.fullName,
          deletedAt: new Date().toISOString(),
        },
        ...prev.tasks,
      ],
    }));
  };

  const handleAddUser = async (payload) => {
    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MANAGER') {
      throw new Error('Only an Admin or Manager can add team members.');
    }
    if (currentUser?.role === 'MANAGER' && (payload.role || 'EMPLOYEE') !== 'EMPLOYEE') {
      throw new Error('Managers can only add Employees.');
    }
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!isWorkspaceEmail(cleanEmail)) {
      throw new Error(`Only ${REQUIRED_EMAIL_DOMAIN} email addresses are allowed.`);
    }
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error(`A member with email '${cleanEmail}' already exists.`);
    }
    if (apiConnected) {
      const created = await createUserInApi(payload, currentUser.role);
      setUsers((prev) => [...prev, created]);
      return created;
    }
    const localUser = {
      id: Date.now(),
      fullName: payload.fullName.trim(),
      email: cleanEmail,
      role: currentUser.role === 'ADMIN' ? payload.role || 'EMPLOYEE' : 'EMPLOYEE',
      team: payload.team?.trim() || 'Engineering',
      accountStatus: 'APPROVED',
      demoPassword: payload.password,
    };
    setUsers((prev) => [...prev, localUser]);
    return localUser;
  };

  const handleRegister = async (payload) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!isWorkspaceEmail(cleanEmail)) {
      throw new Error(
        `Account creation requires a ${REQUIRED_EMAIL_DOMAIN} email (e.g. yourname${REQUIRED_EMAIL_DOMAIN}).`
      );
    }
    try {
      const created = await registerWithApi(payload);
      setApiConnected(true);
      setUsers((prev) => [...prev, created]);
      return created;
    } catch (err) {
      if (err.isHttpError) {
        setApiConnected(true);
        throw err;
      }
      setApiConnected(false);
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error(`An account or request with email '${cleanEmail}' already exists.`);
      }
      const localPending = {
        id: Date.now(),
        fullName: payload.fullName.trim(),
        email: cleanEmail,
        role: 'EMPLOYEE',
        team: payload.team?.trim() || 'Engineering',
        accountStatus: 'PENDING',
        demoPassword: payload.password,
      };
      setUsers((prev) => [...prev, localPending]);
      return localPending;
    }
  };

  const handleDecideApproval = async (userId, status) => {
    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MANAGER') {
      throw new Error('Only a Manager or Admin can approve or reject requests.');
    }
    if (apiConnected) {
      const updated = await decideUserApprovalInApi(userId, status, currentUser.role);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      return updated;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, accountStatus: status } : u))
    );
  };

  const handleLogin = async (email, password) => {
    if (!isWorkspaceEmail(email)) {
      throw new Error(
        `Only ${REQUIRED_EMAIL_DOMAIN} accounts can sign in (e.g. yourname${REQUIRED_EMAIL_DOMAIN}).`
      );
    }
    try {
      const authenticated = await loginWithApi(email, password);
      setApiConnected(true);
      await syncWorkspaceFromApi();
      setAndPersistUser(authenticated);
      return authenticated;
    } catch (err) {
      if (err.isHttpError) {
        setApiConnected(true);
        throw err;
      }
      setApiConnected(false);
      const cleanEmail = email.trim().toLowerCase();
      const matched = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!matched || matched.demoPassword !== password) {
        throw new Error('Invalid email or password.');
      }
      if (matched.accountStatus === 'PENDING') {
        throw new Error('Your account is pending Manager or Admin approval.');
      }
      if (matched.accountStatus === 'REJECTED') {
        throw new Error('Your account request was declined by a Manager or Admin.');
      }
      setAndPersistUser(matched);
      return matched;
    }
  };

  const handleResetPassword = async (userId, newPassword) => {
    if (currentUser?.role !== 'ADMIN') {
      throw new Error('Only an Admin can reset passwords.');
    }
    if (apiConnected) {
      await resetUserPasswordInApi(userId, newPassword, currentUser.role);
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, demoPassword: newPassword } : u))
    );
  };

  const handleChangeOwnPassword = async (currentPassword, newPassword) => {
    if (!currentUser) return;
    if (apiConnected) {
      await changeOwnPasswordInApi(currentUser.email, currentPassword, newPassword);
      return;
    }
    const matchedUser = users.find((u) => u.id === currentUser.id);
    if (!matchedUser || matchedUser.demoPassword !== currentPassword) {
      throw new Error('Current password is incorrect.');
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, demoPassword: newPassword } : u))
    );
  };

  const handleRestoreTask = async (historyItem) => {
    if (currentUser?.role !== 'ADMIN') {
      throw new Error('Only an Admin can restore items from history.');
    }
    if (apiConnected && historyItem.historyId) {
      const restored = await restoreTaskFromHistoryInApi(historyItem.historyId, currentUser.role);
      setTasks((prev) => [...prev, restored]);
      setHistory((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((item) => item.historyId !== historyItem.historyId),
      }));
      return;
    }
    const { deletedBy, deletedAt, historyId, ...taskFields } = historyItem;
    setTasks((prev) => [...prev, { ...taskFields, id: Date.now() }]);
    setHistory((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((item) => item !== historyItem),
    }));
  };

  const handleRestoreProject = async (historyItem) => {
    if (currentUser?.role !== 'ADMIN') {
      throw new Error('Only an Admin can restore items from history.');
    }
    if (apiConnected && historyItem.historyId) {
      const restored = await restoreProjectFromHistoryInApi(historyItem.historyId, currentUser.role);
      setProjects((prev) => [...prev, restored]);
      setHistory((prev) => ({
        ...prev,
        projects: prev.projects.filter((item) => item.historyId !== historyItem.historyId),
      }));
      return;
    }
    const { deletedBy, deletedAt, historyId, ...projectFields } = historyItem;
    setProjects((prev) => [...prev, { ...projectFields, id: Date.now() }]);
    setHistory((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item !== historyItem),
    }));
  };

  const handleChangeUserRole = async (userId, nextRole) => {
    if (currentUser?.role !== 'ADMIN') {
      throw new Error('Only an Admin can change user roles.');
    }
    const target = users.find((u) => u.id === userId);
    const adminCount = users.filter((u) => u.role === 'ADMIN').length;
    if (target?.role === 'ADMIN' && nextRole !== 'ADMIN' && adminCount <= 1) {
      throw new Error('Cannot change the last Admin role. Make another member Admin first.');
    }
    if (apiConnected) {
      const updated = await updateUserRoleInApi(userId, nextRole, currentUser.role);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      if (currentUser.id === userId) {
        setAndPersistUser(updated);
      }
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
    );
    if (currentUser.id === userId) {
      setAndPersistUser((prev) => ({ ...prev, role: nextRole }));
    }
  };

  const handleRemoveUser = async (userId) => {
    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MANAGER') {
      throw new Error('Only an Admin or Manager can remove team members.');
    }
    const target = users.find((u) => u.id === userId);
    if (currentUser.role === 'MANAGER' && target?.role !== 'EMPLOYEE') {
      throw new Error('Managers can only remove Employees.');
    }
    if (currentUser.id === userId) {
      throw new Error('You cannot remove the active logged-in account.');
    }
    if (apiConnected) {
      await removeUserInApi(userId, currentUser.role);
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleCreateProject = async (payload) => {
    if (apiConnected) {
      const created = await createProjectInApi(payload);
      setProjects((prev) => [...prev, created]);
      return created;
    }
    const localProject = {
      id: Date.now(),
      ...payload,
    };
    setProjects((prev) => [...prev, localProject]);
    return localProject;
  };

  const handleUpdateProjectStatus = async (projectId, status) => {
    if (currentUser?.role !== 'ADMIN' && currentUser?.role !== 'MANAGER') {
      throw new Error('Only Admin or Manager can update project status.');
    }
    if (apiConnected) {
      const updated = await updateProjectStatusInApi(projectId, status, currentUser.role);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      return;
    }
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, status } : p))
    );
  };

  const handleDeleteProject = async (projectId) => {
    if (currentUser?.role === 'EMPLOYEE') {
      throw new Error('Employees cannot delete projects.');
    }
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;

    if (currentUser?.role === 'MANAGER' && target.status !== 'COMPLETED') {
      throw new Error('Managers can only delete completed projects.');
    }

    if (apiConnected) {
      const record = await deleteProjectInApi(projectId, currentUser.role, currentUser.fullName);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setHistory((prev) => ({
        ...prev,
        projects: [record, ...prev.projects],
      }));
      return;
    }

    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    setHistory((prev) => ({
      ...prev,
      projects: [
        {
          ...target,
          deletedBy: currentUser.fullName,
          deletedAt: new Date().toISOString(),
        },
        ...prev.projects,
      ],
    }));
  };

  const handleCreateTeam = async (payload) => {
    if (currentUser?.role !== 'MANAGER') {
      throw new Error('Only a Manager can create teams. Admin has view-only access.');
    }
    if (apiConnected) {
      const created = await createTeamInApi(payload, currentUser.role, currentUser.fullName);
      setTeams((prev) => [...prev, created]);
      if (payload.assignedProjectId) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === Number(payload.assignedProjectId)
              ? { ...p, team: created.name }
              : p
          )
        );
      }
      return created;
    }
    const leadUser = users.find(
      (u) => u.email.toLowerCase() === payload.leadEmail.trim().toLowerCase()
    );
    const assignedProj = projects.find(
      (p) => p.id === Number(payload.assignedProjectId)
    );
    const localTeam = {
      id: Date.now(),
      name: payload.name.trim(),
      department: payload.department?.trim() || 'Engineering',
      leadEmail: leadUser?.email || payload.leadEmail,
      leadName: leadUser?.fullName || payload.leadEmail,
      memberEmails: payload.memberEmails,
      assignedProjectId: assignedProj ? assignedProj.id : null,
      assignedProjectName: assignedProj ? assignedProj.name : null,
      sharedBrief: payload.sharedBrief?.trim() || '',
      createdBy: currentUser.fullName,
      createdAt: new Date().toISOString(),
    };
    setTeams((prev) => [...prev, localTeam]);
    if (assignedProj) {
      setProjects((prev) =>
        prev.map((p) => (p.id === assignedProj.id ? { ...p, team: localTeam.name } : p))
      );
    }
    return localTeam;
  };

  const handleUpdateTeam = async (teamId, payload) => {
    if (currentUser?.role !== 'MANAGER') {
      throw new Error('Only a Manager can update teams. Admin has view-only access.');
    }
    if (apiConnected) {
      const updated = await updateTeamInApi(teamId, payload, currentUser.role);
      setTeams((prev) => prev.map((t) => (t.id === teamId ? updated : t)));
      if (payload.assignedProjectId) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === Number(payload.assignedProjectId)
              ? { ...p, team: updated.name }
              : p
          )
        );
      }
      return updated;
    }
    const leadUser = users.find(
      (u) => u.email.toLowerCase() === payload.leadEmail.trim().toLowerCase()
    );
    const assignedProj = projects.find(
      (p) => p.id === Number(payload.assignedProjectId)
    );
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              name: payload.name.trim(),
              department: payload.department?.trim() || 'Engineering',
              leadEmail: leadUser?.email || payload.leadEmail,
              leadName: leadUser?.fullName || payload.leadEmail,
              memberEmails: payload.memberEmails,
              assignedProjectId: assignedProj ? assignedProj.id : null,
              assignedProjectName: assignedProj ? assignedProj.name : null,
              sharedBrief: payload.sharedBrief?.trim() || '',
            }
          : t
      )
    );
    if (assignedProj) {
      setProjects((prev) =>
        prev.map((p) => (p.id === assignedProj.id ? { ...p, team: payload.name.trim() } : p))
      );
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (currentUser?.role !== 'MANAGER') {
      throw new Error('Only a Manager can delete teams.');
    }
    if (apiConnected) {
      await deleteTeamInApi(teamId, currentUser.role);
    }
    setTeams((prev) => prev.filter((t) => t.id !== teamId));
  };

  if (!currentUser) {
    return (
      <LoginPage
        onLogin={handleLogin}
        onRegister={handleRegister}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <DashboardPage
      currentUser={currentUser}
      users={users}
      projects={projects}
      tasks={tasks}
      teams={teams}
      history={history}
      apiConnected={apiConnected}
      theme={theme}
      onToggleTheme={toggleTheme}
      onRetryConnection={syncWorkspaceFromApi}
      onLogout={() => setAndPersistUser(null)}
      onCreateTask={handleCreateTask}
      onUpdateTaskStatus={handleUpdateTaskStatus}
      onDeleteTask={handleDeleteTask}
      onAddUser={handleAddUser}
      onChangeUserRole={handleChangeUserRole}
      onDecideApproval={handleDecideApproval}
      onResetPassword={handleResetPassword}
      onChangeOwnPassword={handleChangeOwnPassword}
      onRemoveUser={handleRemoveUser}
      onCreateProject={handleCreateProject}
      onUpdateProjectStatus={handleUpdateProjectStatus}
      onDeleteProject={handleDeleteProject}
      onCreateTeam={handleCreateTeam}
      onUpdateTeam={handleUpdateTeam}
      onDeleteTeam={handleDeleteTeam}
      onRestoreTask={handleRestoreTask}
      onRestoreProject={handleRestoreProject}
    />
  );
}
