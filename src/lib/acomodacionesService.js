import { apiFetch } from './api';

export async function getAcomodaciones() {
  const data = await apiFetch('/api/accomodations/get-Available', { method: 'GET' });
  return Array.isArray(data?.acomodaciones) ? data.acomodaciones : [];
}

export async function uploadAcomodacionesXlsx(file) {
  const form = new FormData();
  form.append('file', file);

  // note: apiFetch automatically prepends base URL if path is relative
  const base = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE) || 'http://localhost:4000';
  const url = `${base}/api/accomodations/upload-file`;

  const token = sessionStorage.getItem('token') || localStorage.getItem('token');
  const res = await fetch(url, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const err = new Error(data?.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}
