import { Eye, EyeOff, Lock, ShieldCheck, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { GOOGLE_AUTH_URL } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { getBackendOrigin } from "../../util/utils";

const BACKEND_ORIGIN = getBackendOrigin(GOOGLE_AUTH_URL);

export default function AuthModal({ open, initialMode = "login", onClose }) {
  const { login, signup, applySession } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode, open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") await login(email, password);
      else await signup(name, email, password);
      onClose();
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  const handleGooglePopup = () => {
    setError(null);
    setBusy(true);

    const w = 500;
    const h = 620;
    const left = window.screenX + Math.max(0, (window.outerWidth - w) / 2);
    const top = window.screenY + Math.max(0, (window.outerHeight - h) / 2);

    const popup = window.open(
      GOOGLE_AUTH_URL,
      "utilitysync_google_auth",
      `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`,
    );

    if (!popup) {
      window.location.assign(GOOGLE_AUTH_URL);
      return;
    }

    let settled = false;

    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      clearInterval(timer);
    };

    const onMessage = async (event) => {
      if (event.origin !== BACKEND_ORIGIN) return;
      const data = event.data;
      if (!data || data.type !== "GOOGLE_AUTH_SUCCESS" || !data.token) return;

      settled = true;
      cleanup();
      try {
        await applySession({ token: data.token, user: data.user });
        onClose();
      } catch (err) {
        setError(err.message || "Failed to finish Google sign-in");
      } finally {
        setBusy(false);
      }
    };

    window.addEventListener("message", onMessage);

    const timer = setInterval(() => {
      if (popup.closed) {
        cleanup();
        if (!settled) setBusy(false);
      }
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
      <div className="glass-card relative w-full max-w-md rounded-2xl border-indigo-200/90 p-6 shadow-2xl dark:border-cyan-400/30">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200 dark:bg-cyan-500/15 dark:text-cyan-400 dark:ring-cyan-400/30">
            <Zap className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-xl font-bold tracking-tight">UtilitySync</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Home Utility Bills Tracker
          </p>
          <p className="mt-2 text-sm font-semibold">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-900/90">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition ${
              mode === "login"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-cyan-500/20 dark:text-cyan-300"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition ${
              mode === "signup"
                ? "bg-white text-indigo-700 shadow-sm dark:bg-cyan-500/20 dark:text-cyan-300"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Abhishek Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-900/85 dark:text-white dark:focus:border-cyan-400"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-900/85 dark:text-white dark:focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-900/85 dark:text-white dark:focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-60 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
          >
            <Lock className="h-4 w-4" />
            <span>
              {busy
                ? "Please wait..."
                : mode === "login"
                  ? "Sign In to Your Account"
                  : "Create Account"}
            </span>
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-[11px] text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span>or continue with</span>
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <button
          type="button"
          onClick={handleGooglePopup}
          disabled={busy}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50/60 active:scale-[0.99] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100 dark:hover:border-cyan-400/60 dark:hover:bg-slate-800"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-extrabold text-indigo-600 ring-1 ring-slate-200">
            G
          </span>
          <span>Continue with Google</span>
        </button>

        <button
          type="button"
          onClick={() => setMode((m) => (m === "login" ? "signup" : "login"))}
          className="mt-4 w-full cursor-pointer text-center text-xs font-medium text-indigo-600 hover:underline dark:text-cyan-400"
        >
          {mode === "login"
            ? "Don't have an account? Sign up"
            : "Already have an account? Sign in"}
        </button>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>Protected by MongoDB Direct Cache · Passport OAuth</span>
        </div>
      </div>
    </div>
  );
}
