import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  authApi,
  clearStoredSession,
  getSessionExpiresAt,
  getStoredUser,
  getToken,
  getTokenExpiresAt,
  isTokenExpired,
  setStoredUser,
  setToken,
} from "../api/client";
import { normalizeAuthUser } from "../util/utils";

const AuthContext = createContext(null);

function isValidUser(user) {
  return Boolean(
    user && typeof user.email === "string" && user.email.trim(),
  );
}

function consumeHashAuth() {
  const hash = window.location.hash || "";
  const searchParams = new URLSearchParams(window.location.search);
  let params = searchParams;
  if (hash.startsWith("#")) {
    const hashParams = new URLSearchParams(hash.slice(1));
    if (hashParams.has("token")) params = hashParams;
  }
  const token = params.get("token");
  if (!token) return null;

  let user = null;
  const rawUser = params.get("user");
  if (rawUser) {
    try {
      user = JSON.parse(decodeURIComponent(rawUser));
    } catch {
      user = null;
    }
  }

  setToken(token);
  setStoredUser(null);
  const nextHash =
    window.location.hash && !window.location.hash.startsWith("#token")
      ? window.location.hash
      : "";
  const nextSearch = new URLSearchParams(window.location.search);
  nextSearch.delete("token");
  nextSearch.delete("user");
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${nextSearch.toString() ? `?${nextSearch}` : ""}${nextHash}`,
  );
  return { token, user };
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);
  const restoreStarted = useRef(false);

  const updateUser = useCallback((nextUser) => {
    const normalizedUser = isValidUser(nextUser)
      ? normalizeAuthUser(nextUser)
      : null;
    setUserState(normalizedUser);
    setStoredUser(normalizedUser);
  }, []);

  const clearSession = useCallback(() => {
    clearStoredSession();
    setUserState(null);
  }, []);

  const validateSession = useCallback(
    async (token) => {
      try {
        const data = await authApi.me();
        if (getToken() !== token) return;
        if (isValidUser(data.user)) updateUser(data.user);
        else clearSession();
      } catch (error) {
        if (
          getToken() === token &&
          (error.status === 401 || error.status === 403)
        ) {
          clearSession();
        }
      }
    },
    [clearSession, updateUser],
  );

  const restoreSession = useCallback(async () => {
    const fromHash = consumeHashAuth();
    const token = fromHash?.token || getToken();
    const cachedUser = fromHash ? fromHash.user : getStoredUser();

    if (!token || isTokenExpired(token)) {
      clearSession();
      setLoading(false);
      return;
    }

    if (isValidUser(cachedUser)) {
      updateUser(cachedUser);
      setLoading(false);
      void validateSession(token);
      return;
    }

    if (!fromHash?.token) {
      clearSession();
      setLoading(false);
      return;
    }

    try {
      const data = await authApi.me();
      if (getToken() === token && isValidUser(data.user)) {
        updateUser(data.user);
      } else {
        clearSession();
      }
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession, updateUser, validateSession]);

  useEffect(() => {
    if (restoreStarted.current) return;
    restoreStarted.current = true;
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (!user) return undefined;

    const token = getToken();
    const sessionExpiresAt = getSessionExpiresAt();
    if (!token || !sessionExpiresAt) {
      clearSession();
      return undefined;
    }

    const tokenExpiresAt = getTokenExpiresAt(token);
    const expiresAt = Math.min(
      sessionExpiresAt,
      tokenExpiresAt ?? Number.POSITIVE_INFINITY,
    );
    const timeout = window.setTimeout(
      clearSession,
      Math.max(0, expiresAt - Date.now()),
    );
    return () => window.clearTimeout(timeout);
  }, [user, clearSession]);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    if (!data.token || !isValidUser(data.user)) {
      clearSession();
      throw new Error("The login response did not include a valid session.");
    }
    setToken(data.token);
    updateUser(data.user);
    return data;
  };

  const signup = async (name, email, password) => {
    const data = await authApi.signup({ name, email, password });
    if (!data.token || !isValidUser(data.user)) {
      clearSession();
      throw new Error("The signup response did not include a valid session.");
    }
    setToken(data.token);
    updateUser(data.user);
    return data;
  };

  const applySession = useCallback(async (payload) => {
    if (!payload?.token) return;
    if (isTokenExpired(payload.token)) {
      clearSession();
      throw new Error("The sign-in session has expired. Please sign in again.");
    }
    setToken(payload.token);
    if (isValidUser(payload.user)) {
      updateUser(payload.user);
      return;
    }
    try {
      const me = await authApi.me();
      if (isValidUser(me.user)) updateUser(me.user);
      else clearSession();
    } catch (error) {
      clearSession();
      throw error;
    }
  }, [clearSession, updateUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser: updateUser,
        loading,
        login,
        signup,
        applySession,
        logout: clearSession,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
