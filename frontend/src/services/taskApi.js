const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

async function requestWithTimeout(url, options = {}, timeoutMs = 2000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if (!response.ok) {
      throw new Error(data?.message || `HTTP ${response.status}`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export function fetchWorkspaceData() {
  return Promise.all([
    requestWithTimeout(`${API_BASE_URL}/api/tasks`),
    requestWithTimeout(`${API_BASE_URL}/api/users`),
    requestWithTimeout(`${API_BASE_URL}/api/projects`),
  ]).then(([tasks, users, projects]) => ({ tasks, users, projects }));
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

export function createProjectInApi(projectPayload) {
  return requestWithTimeout(`${API_BASE_URL}/api/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(projectPayload),
  }, 4000);
}
