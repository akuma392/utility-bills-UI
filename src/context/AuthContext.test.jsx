import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  authApi,
  clearStoredSession,
  getSessionExpiresAt,
  getStoredUser,
  getToken,
  SESSION_TTL_MS,
  setStoredUser,
  setToken,
} from "../api/client";
import { AuthProvider, useAuth } from "./AuthContext";

afterEach(() => {
  jest.useRealTimers();
});

jest.mock("../api/client", () => {
  const actual = jest.requireActual("../api/client");
  return {
    ...actual,
    authApi: {
      ...actual.authApi,
      me: jest.fn(),
      login: jest.fn(),
      signup: jest.fn(),
    },
  };
});

function AuthStateProbe() {
  const { user, loading, isAuthenticated, login, logout } = useAuth();

  return (
    <div>
      <span>Loading: {String(loading)}</span>
      <span>Authenticated: {String(isAuthenticated)}</span>
      <span>Email: {user?.email || "none"}</span>
      <button
        type="button"
        onClick={() => login("user@example.com", "password")}
      >
        Sign in
      </button>
      <button type="button" onClick={logout}>
        Log out
      </button>
    </div>
  );
}

function renderAuthProvider() {
  return render(
    <AuthProvider>
      <AuthStateProbe />
    </AuthProvider>,
  );
}

beforeEach(() => {
  clearStoredSession();
  jest.clearAllMocks();
  authApi.me.mockResolvedValue({ user: { email: "server@example.com" } });
});

test("restores cached user immediately and refreshes it in the background", async () => {
  let resolveMe;
  authApi.me.mockReturnValue(
    new Promise((resolve) => {
      resolveMe = resolve;
    }),
  );
  setToken("valid-token");
  setStoredUser({ email: "cached@example.com", name: "Cached User" });

  renderAuthProvider();

  expect(await screen.findByText("Email: cached@example.com")).toBeInTheDocument();
  expect(screen.getByText("Loading: false")).toBeInTheDocument();
  expect(authApi.me).toHaveBeenCalledTimes(1);

  resolveMe({ user: { email: "fresh@example.com", name: "Fresh User" } });
  expect(await screen.findByText("Email: fresh@example.com")).toBeInTheDocument();
  expect(getStoredUser()).toEqual(
    expect.objectContaining({ email: "fresh@example.com" }),
  );
});

test("clears an expired JWT and cached user without waiting on the API", async () => {
  const encode = (value) => window.btoa(JSON.stringify(value));
  const expiredToken = `header.${encode({ exp: Math.floor(Date.now() / 1000) - 1 })}.signature`;
  setToken(expiredToken);
  setStoredUser({ email: "cached@example.com" });

  renderAuthProvider();

  expect(await screen.findByText("Authenticated: false")).toBeInTheDocument();
  expect(screen.getByText("Loading: false")).toBeInTheDocument();
  expect(getToken()).toBeNull();
  expect(getStoredUser()).toBeNull();
  expect(authApi.me).not.toHaveBeenCalled();
});

test("requires both token and cached user before restoring a session", async () => {
  setToken("valid-token");

  renderAuthProvider();

  expect(await screen.findByText("Authenticated: false")).toBeInTheDocument();
  expect(screen.getByText("Loading: false")).toBeInTheDocument();
  expect(getToken()).toBeNull();
  expect(authApi.me).not.toHaveBeenCalled();
});

test("persists token and user details after login", async () => {
  authApi.login.mockResolvedValue({
    token: "new-token",
    user: { email: "logged-in@example.com", name: "Logged In" },
  });

  renderAuthProvider();
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

  await waitFor(() => {
    expect(screen.getByText("Authenticated: true")).toBeInTheDocument();
  });
  expect(getToken()).toBe("new-token");
  expect(getStoredUser()).toEqual(
    expect.objectContaining({ email: "logged-in@example.com" }),
  );
});

test("logout clears the token, user, and stored expiry", async () => {
  setToken("valid-token");
  setStoredUser({ email: "cached@example.com" });

  renderAuthProvider();
  expect(await screen.findByText("Authenticated: true")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Log out" }));

  expect(screen.getByText("Authenticated: false")).toBeInTheDocument();
  expect(getToken()).toBeNull();
  expect(getStoredUser()).toBeNull();
  expect(getSessionExpiresAt()).toBeNull();
});

test("logs out a cached user when the 72-hour session expires in an open tab", () => {
  jest.useFakeTimers();
  jest.setSystemTime(1_800_000_000_000);
  authApi.me.mockReturnValue(new Promise(() => {}));
  setToken("valid-token");
  setStoredUser({ email: "cached@example.com" });

  renderAuthProvider();

  expect(screen.getByText("Authenticated: true")).toBeInTheDocument();
  act(() => {
    jest.advanceTimersByTime(SESSION_TTL_MS);
  });

  expect(screen.getByText("Authenticated: false")).toBeInTheDocument();
  expect(getToken()).toBeNull();
  expect(getStoredUser()).toBeNull();
  jest.useRealTimers();
});
