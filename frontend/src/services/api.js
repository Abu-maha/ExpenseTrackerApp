const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function fetchAPI(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error?.error || `${path} failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  get: (path) => fetchAPI(path),
  post: (path, data) => fetchAPI(path, { method: "POST", body: JSON.stringify(data) }),
  put: (path, data) => fetchAPI(path, { method: "PUT", body: JSON.stringify(data) }),
  delete: (path) => fetchAPI(path, { method: "DELETE" }),
};

export async function apiGet(path) {
  const res = await fetch(`${API_BASE_URL}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return res.json();
}

