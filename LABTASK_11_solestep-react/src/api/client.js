const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const TOKEN_KEY = "solestep_token";
export const USER_KEY = "solestep_user";

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  },
  save(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

// AuthContext registers a callback here so a 401 anywhere logs the user out in React state.
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

/** fetch wrapper: adds the Bearer token, unwraps { success, data } and throws readable errors. */
export async function api(path, options = {}) {
  const token = storage.getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith("/auth/login")) {
      onUnauthorized();
      throw new Error(token ? "Your session has expired. Please log in again." : "Please log in to continue.");
    }
    let message;
    if (data && typeof data === "object") {
      message = Array.isArray(data.errors) && data.errors.length
        ? data.errors.join(", ")
        : Array.isArray(data.message) ? data.message.join(", ") : data.message;
    } else {
      message = data;
    }
    throw new Error(message || `Request failed (${response.status})`);
  }

  if (data && typeof data === "object" && data.success === true && "data" in data) return data.data;
  return data;
}
