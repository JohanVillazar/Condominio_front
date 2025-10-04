// Minimal API helper for fetch requests
export async function apiFetch(path, options = {}) {
  // Use Vite's import.meta.env in the browser; fallback to localhost
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE) || "http://localhost:4000";
  const url = path.startsWith("http") ? path : `${base}${path}`;

  const headers = options.headers || {};
  const token = sessionStorage.getItem("token") || localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (e) {
    data = text;
  }

  if (!res.ok) {
    const err = new Error(data?.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }

  return data;
}
