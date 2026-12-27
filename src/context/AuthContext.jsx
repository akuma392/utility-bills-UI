import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authApi, getToken, setToken } from "../api/client";
import { normalizeAuthUser } from "../util/utils";

const AuthContext = createContext(null);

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
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMe = useCallback(async () => {
    const fromHash = consumeHashAuth();
    if (fromHash?.user) {
      setUser(normalizeAuthUser(fromHash.user));
    }

    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await authApi.me();
      setUser(normalizeAuthUser(data.user));
    } catch {
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    setToken(data.token);
    setUser(normalizeAuthUser(data.user));
    return data;
  };

  const signup = async (name, email, password) => {
    const data = await authApi.signup({ name, email, password });
    setToken(data.token);
    setUser(normalizeAuthUser(data.user));
    return data;
  };

  const applySession = useCallback(async (payload) => {
    if (!payload?.token) return;
    setToken(payload.token);
    if (payload.user) {
      setUser(normalizeAuthUser(payload.user));
      return;
    }
    const me = await authApi.me();
    setUser(normalizeAuthUser(me.user));
  }, []);

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        signup,
        applySession,
        logout,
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
