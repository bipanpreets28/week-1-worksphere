const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

async function requestWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if (!response.ok) {
      const err = new Error(data?.message || `HTTP ${response.status}`);
      err.isHttpError = true;
      err.status = response.status;
      throw err;
    }
    return data;
  } catch (err) {
    if (err.isHttpError) throw err;
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check that the backend server is running.');
    }
    throw new Error('Cannot reach backend at ' + API_BASE_URL + '. Please restart/start the Spring Boot server.');
  } finally {
    clearTimeout(timer);
  }
}

export function fetchWorkspaceData() {
  return Promise.all([
    requestWithTimeout(`${API_BASE_URL}/api/tasks`, {}, 6000),
    requestWithTimeout(`${API_BASE_URL}/api/users`, {}, 6000),
    requestWithTimeout(`${API_BASE_URL}/api/projects`, {}, 6000),
    requestWithTimeout(`${API_BASE_URL}/api/history`, {}, 6000),
    requestWithTimeout(`${API_BASE_URL}/api/teams`, {}, 6000),
  ]).then(([tasks, users, projects, history, teams]) => ({
    tasks,
    users,
    projects,
    history,
    teams,
  }));
}

export function createTaskInApi(taskPayload) {
  return requestWithTimeout(`${API_BASE_URL}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(taskPayload),
  }, 4000);
}

export function updateTaskStatusInApi(taskId, status) {
  return requestWithTimeout(`${API_BASE_URL}/api/tasks/${taskId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  }, 4000);
}

export function deleteTaskInApi(taskId, requesterRole, requesterName) {
  return requestWithTimeout(`${API_BASE_URL}/api/tasks/${taskId}`, {
    method: 'DELETE',
    headers: {
      'X-User-Role': requesterRole,
      'X-User-Name': requesterName,
    },
  }, 4000);
}

export function registerWithApi(payload) {
  return requestWithTimeout(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }, 5000);
}

export function loginWithApi(email, password) {
  return requestWithTimeout(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  }, 5000);
}

export function decideUserApprovalInApi(userId, status, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/users/${userId}/approval`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': requesterRole,
    },
    body: JSON.stringify({ status }),
  }, 4000);
}

export function changeOwnPasswordInApi(email, currentPassword, newPassword) {
  return requestWithTimeout(`${API_BASE_URL}/api/auth/password`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, currentPassword, newPassword }),
  }, 4000);
}

export function restoreTaskFromHistoryInApi(historyId, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/history/tasks/${historyId}/restore`, {
    method: 'POST',
    headers: { 'X-User-Role': requesterRole },
  }, 4000);
}

export function restoreProjectFromHistoryInApi(historyId, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/history/projects/${historyId}/restore`, {
    method: 'POST',
    headers: { 'X-User-Role': requesterRole },
  }, 4000);
}

export function createTeamInApi(teamPayload, requesterRole, requesterName) {
  return requestWithTimeout(`${API_BASE_URL}/api/teams`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': requesterRole,
      'X-User-Name': requesterName,
    },
    body: JSON.stringify(teamPayload),
  }, 4000);
}

export function updateTeamInApi(teamId, teamPayload, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/teams/${teamId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': requesterRole,
    },
    body: JSON.stringify(teamPayload),
  }, 4000);
}

export function deleteTeamInApi(teamId, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/teams/${teamId}`, {
    method: 'DELETE',
    headers: {
      'X-User-Role': requesterRole,
    },
  }, 4000);
}

export function createUserInApi(userPayload, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': requesterRole,
    },
    body: JSON.stringify(userPayload),
  }, 4000);
}

export function resetUserPasswordInApi(userId, password, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/users/${userId}/password`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': requesterRole,
    },
    body: JSON.stringify({ password }),
  }, 4000);
}

export function updateUserRoleInApi(userId, newRole, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/users/${userId}/role`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': requesterRole,
    },
    body: JSON.stringify({ role: newRole }),
  }, 4000);
}

export function removeUserInApi(userId, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/users/${userId}`, {
    method: 'DELETE',
    headers: {
      'X-User-Role': requesterRole,
    },
  }, 4000);
}

export function createProjectInApi(projectPayload) {
  return requestWithTimeout(`${API_BASE_URL}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(projectPayload),
  }, 4000);
}

export function updateProjectStatusInApi(projectId, status, requesterRole) {
  return requestWithTimeout(`${API_BASE_URL}/api/projects/${projectId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': requesterRole,
    },
    body: JSON.stringify({ status }),
  }, 4000);
}

export function deleteProjectInApi(projectId, requesterRole, requesterName) {
  return requestWithTimeout(`${API_BASE_URL}/api/projects/${projectId}`, {
    method: 'DELETE',
    headers: {
      'X-User-Role': requesterRole,
      'X-User-Name': requesterName,
    },
  }, 4000);
}
