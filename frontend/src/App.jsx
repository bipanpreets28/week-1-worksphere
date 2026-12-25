import React, { useEffect, useState } from 'react';
import LoginPage from './components/LoginPage';
import DashboardPage from './components/DashboardPage';
import {
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from './data/mockData';
import {
  changeOwnPasswordInApi,
  createProjectInApi,
  createTaskInApi,
  createUserInApi,
  deleteProjectInApi,
  deleteTaskInApi,
  fetchWorkspaceData,
  loginWithApi,
  removeUserInApi,
  resetUserPasswordInApi,
  restoreProjectFromHistoryInApi,
  restoreTaskFromHistoryInApi,
  updateProjectStatusInApi,
  updateTaskStatusInApi,
  updateUserRoleInApi,
} from './services/taskApi';

export default function App() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [history, setHistory] = useState({ tasks: [], projects: [] });
  const [apiConnected, setApiConnected] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const syncWorkspaceFromApi = async () => {
    const data = await fetchWorkspaceData();
    setTasks(data.tasks);
    setUsers(data.users);
    setProjects(data.projects);
    setHistory(data.history || { tasks: [], projects: [] });
    setApiConnected(true);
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
        setHistory(data.history || { tasks: [], projects: [] });
        setApiConnected(true);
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
    if (currentUser?.role !== 'ADMIN') {
      throw new Error('Only an Admin can add new team members.');
    }
    const cleanEmail = payload.email.trim().toLowerCase();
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
      role: payload.role || 'EMPLOYEE',
      team: payload.team?.trim() || 'Engineering',
      demoPassword: payload.password,
    };
    setUsers((prev) => [...prev, localUser]);
    return localUser;
  };

  const handleLogin = async (email, password) => {
    try {
      const authenticated = await loginWithApi(email, password);
      setApiConnected(true);
      await syncWorkspaceFromApi();
      setCurrentUser(authenticated);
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
      setCurrentUser(matched);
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
    if (currentUser.demoPassword !== currentPassword) {
      throw new Error('Current password is incorrect.');
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, demoPassword: newPassword } : u))
    );
    setCurrentUser((prev) => ({ ...prev, demoPassword: newPassword }));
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
        setCurrentUser(updated);
      }
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
    );
    if (currentUser.id === userId) {
      setCurrentUser((prev) => ({ ...prev, role: nextRole }));
    }
  };

  const handleRemoveUser = async (userId) => {
    if (currentUser?.role !== 'ADMIN') {
      throw new Error('Only an Admin can remove team members.');
    }
    if (currentUser.id === userId) {
      throw new Error('You cannot remove the active logged-in Admin account.');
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

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <DashboardPage
      currentUser={currentUser}
      users={users}
      projects={projects}
      tasks={tasks}
      history={history}
      apiConnected={apiConnected}
      onRetryConnection={syncWorkspaceFromApi}
      onLogout={() => setCurrentUser(null)}
      onCreateTask={handleCreateTask}
      onUpdateTaskStatus={handleUpdateTaskStatus}
      onDeleteTask={handleDeleteTask}
      onAddUser={handleAddUser}
      onChangeUserRole={handleChangeUserRole}
      onResetPassword={handleResetPassword}
      onChangeOwnPassword={handleChangeOwnPassword}
      onRemoveUser={handleRemoveUser}
      onCreateProject={handleCreateProject}
      onUpdateProjectStatus={handleUpdateProjectStatus}
      onDeleteProject={handleDeleteProject}
      onRestoreTask={handleRestoreTask}
      onRestoreProject={handleRestoreProject}
    />
  );
}
