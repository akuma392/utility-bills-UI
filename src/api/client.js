const API_BASE_URL = (
  process.env.REACT_APP_API_BASE_URL || "https://utility-bills-backend.onrender.com"
).replace(/\/+$/, "");

const TOKEN_KEY = "utilitysync_token";
export const GOOGLE_AUTH_URL = `${API_BASE_URL}/api/auth/google`;

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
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
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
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
  getAccounts: ({ force = false, refresh } = {}) => {
    const params = new URLSearchParams({ force: String(force) });
    if (refresh !== undefined) params.set("refresh", String(refresh));
    return request(`/api/utilities/accounts?${params.toString()}`);
  },
  addAccount: (body) =>
    request("/api/utilities/accounts", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  refreshAccount: (accountId) =>
    request(`/api/utilities/accounts/${accountId}/refresh`, { method: "POST" }),
  getSpending: (months = 6) => request(`/api/utilities/spending?months=${months}`),
  getHealth: () => request("/health"),
};