const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: 'include',
    cache: 'no-store',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && !path.startsWith('/auth/me') && window.location.pathname !== '/login') {
    window.location.href = '/login';
    throw new Error('Not authenticated');
  }
  if (!res.ok) {
    const e = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(e.error ?? res.statusText);
  }
  return res.json();
}

export const api = {
  get:   (path)        => req('GET',   path),
  post:  (path, body)  => req('POST',  path, body),
  patch: (path, body)  => req('PATCH', path, body),
};
