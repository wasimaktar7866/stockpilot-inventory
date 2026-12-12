const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export async function api(path, { token, ...options } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Token ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = Object.values(body).flat().join(' ') || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}
