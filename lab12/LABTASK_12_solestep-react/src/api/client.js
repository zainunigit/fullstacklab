const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
export const TOKEN_KEY = 'solestep_token';
export const USER_KEY = 'solestep_user';
export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser: () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } },
  save: (token, user) => { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)); },
  clear: () => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); },
};
export async function api(path, options = {}) {
  const token = storage.getToken();
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    });
  } catch {
    throw new Error(`Cannot reach the SoleStep API at ${API_URL}. Start the backend and check VITE_API_URL.`);
  }
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event('solestep:unauthorized'));
    const message = Array.isArray(data?.message) ? data.message.join(', ') : data?.message || data?.error || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data && typeof data === 'object' && data.success === true && 'data' in data ? data.data : data;
}
export const money = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount || 0));
