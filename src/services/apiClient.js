const API_URL = import.meta.env.VITE_API_URL || '/api';

export function clearAdminAuthentication() {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('isAdminAuthenticated');
  sessionStorage.removeItem('isAdminAuthenticated');
  localStorage.removeItem('adminLastActivityAt');
}

export async function apiRequest(path, options = {}) {
  const headers = { ...options.headers };
  const token = localStorage.getItem('adminToken');

  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || data.message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export { API_URL };
