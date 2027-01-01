const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL || "https://utility-bills-backend.onrender.com"
).replace(/\/+$/, "");

const TOKEN_KEY = "utilitysync_token";
const USER_KEY = "utilitysync_user";
const SESSION_EXPIRY_KEY = "utilitysync_session_expires_at";
export const SESSION_TTL_MS = 72 * 60 * 60 * 1000;
export const GOOGLE_AUTH_URL = `${API_BASE_URL}/api/auth/google`;

export function getSessionExpiresAt() {
  const expiresAt = Number(localStorage.getItem(SESSION_EXPIRY_KEY));
  return Number.isFinite(expiresAt) && expiresAt > 0 ? expiresAt : null;
}

export function isStoredSessionExpired(now = Date.now()) {
  const hasStoredSession =
    localStorage.getItem(TOKEN_KEY) || localStorage.getItem(USER_KEY);
  if (!hasStoredSession) return false;

  const expiresAt = getSessionExpiresAt();
  return expiresAt === null || expiresAt <= now;
}

export function getTokenExpiresAt(token) {
  const payload = token?.split(".")[1];
  if (!payload) return null;

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const paddedBase64 = base64.padEnd(
      Math.ceil(base64.length / 4) * 4,
      "=",
    );
    const decoded = window.atob(paddedBase64);
    const claims = JSON.parse(decoded);
    return typeof claims.exp === "number" ? claims.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function getToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  const hasStoredSession = Boolean(
    token ||
      localStorage.getItem(USER_KEY) ||
      localStorage.getItem(SESSION_EXPIRY_KEY),
  );
  if (!token || isStoredSessionExpired() || isTokenExpired(token)) {
    if (hasStoredSession) clearStoredSession();
    return null;
  }
  return token;
}

export function getStoredUser() {
  if (!getToken()) return null;
  const rawUser = localStorage.getItem(USER_KEY);
  if (!rawUser) return null;

  try {
    const user = JSON.parse(rawUser);
    return user && typeof user === "object" && !Array.isArray(user)
      ? user
      : null;
  } catch {
    return null;
  }
}

export function setToken(token) {
  if (!token) {
    clearStoredSession();
    return;
  }

  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(
    SESSION_EXPIRY_KEY,
    String(Date.now() + SESSION_TTL_MS),
  );
}

export function setStoredUser(user) {
  if (!user) {
    localStorage.removeItem(USER_KEY);
    return;
  }

  const cachedUser = {
    id: user.id,
    _id: user._id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    authProvider: user.authProvider,
    role: user.role,
  };
  localStorage.setItem(USER_KEY, JSON.stringify(cachedUser));
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(SESSION_EXPIRY_KEY);
}

export function isTokenExpired(token, now = Date.now()) {
  const expiresAt = getTokenExpiresAt(token);
  return expiresAt !== null && expiresAt <= now;
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(
      data.error || data.message || `Request failed (${res.status})`,
    );
    error.status = res.status;
    throw error;
  }
  return data;
}

export const authApi = {
  signup: (body) =>
    request("/api/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  login: (body) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  me: () => request("/api/auth/me"),
  updateProfile: (body) =>
    request("/api/auth/profile", { method: "PATCH", body: JSON.stringify(body) }),
};

export const profileApi = {
  getProfile: () => request("/api/profile"),
};

export const utilitiesApi = {
  getAccounts: ({ force = false } = {}) =>
    request(`/api/utilities/accounts?force=${Boolean(force)}`),
  getAccountDetails: (accountId) =>
    request(
      `/api/utilities/accounts/${encodeURIComponent(accountId)}/details`,
    ),
  addAccount: (body) =>
    request("/api/utilities/accounts", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteAccount: (accountId) =>
    request(`/api/utilities/accounts/${encodeURIComponent(accountId)}`, {
      method: "DELETE",
    }),
  refreshAccount: (accountId) =>
    request(`/api/utilities/accounts/${accountId}/refresh`, {
      method: "POST",
      body: JSON.stringify({ force: true }),
    }),
  refreshAllAccounts: () =>
    request("/api/utilities/refresh-all", { method: "POST" }),
  getSpending: (months = 6) => request(`/api/utilities/spending?months=${months}`),
  getHealth: () => request("/health"),
};