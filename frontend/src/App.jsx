import React, { useEffect, useState } from 'react';
import LoginPage from './components/LoginPage';
import DashboardPage from './components/DashboardPage';
import {
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from './data/mockData';
import {
  createProjectInApi,
  createTaskInApi,
  fetchWorkspaceData,
  updateTaskStatusInApi,
  updateUserRoleInApi,
} from './services/taskApi';

export default function App() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [apiConnected, setApiConnected] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let mounted = true;
    fetchWorkspaceData()
      .then((data) => {
        if (!mounted) return;
        setTasks(data.tasks);
        setUsers(data.users);
        setProjects(data.projects);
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

  const handleChangeUserRole = async (userId, nextRole) => {
    if (currentUser?.role !== 'ADMIN') {
      throw new Error('Only an Admin can change user roles.');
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

  if (!currentUser) {
    return <LoginPage users={users} onLogin={setCurrentUser} />;
  }

  return (
    <DashboardPage
      currentUser={currentUser}
      users={users}
      projects={projects}
      tasks={tasks}
      apiConnected={apiConnected}
      onLogout={() => setCurrentUser(null)}
      onCreateTask={handleCreateTask}
      onUpdateTaskStatus={handleUpdateTaskStatus}
      onChangeUserRole={handleChangeUserRole}
      onCreateProject={handleCreateProject}
    />
  );
}
