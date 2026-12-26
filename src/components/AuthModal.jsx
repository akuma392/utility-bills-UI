import { GoogleLogin } from "@react-oauth/google";
import { X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthModal({ open, initialMode = "login", onClose }) {
  const { login, signup, loginWithGoogle } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode, open]);

  if (!open) return null;

  const hasGoogleClient = Boolean(process.env.REACT_APP_GOOGLE_CLIENT_ID);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="glass-card w-full max-w-md rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-emerald-600 dark:text-cyan-400" />
            <h3 className="text-base font-bold">
              {mode === "login"
                ? "Sign in to UtilitySync"
                : "Create your account"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === "signup" && (
            <input
              type="text"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-900/85"
            />
          )}
          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-900/85"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm outline-none dark:border-slate-700 dark:bg-slate-900/85"
          />

          {error && (
            <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-500">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950"
          >
            {busy
              ? "Please wait..."
              : mode === "login"
                ? "Login"
                : "Create Account"}
          </button>
        </form>

        {hasGoogleClient && (
          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={async (cred) => {
                  if (!cred?.credential) return;
                  setBusy(true);
                  setError(null);
                  try {
                    await loginWithGoogle(cred.credential);
                    onClose();
                  } catch (err) {
                    setError(err.message || "Google sign-in failed");
                  } finally {
                    setBusy(false);
                  }
                }}
                onError={() =>
                  setError("Google sign-in was cancelled or blocked")
                }
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMode((m) => (m === "login" ? "signup" : "login"))}
          className="mt-4 w-full text-center text-xs text-emerald-700 hover:underline dark:text-cyan-400"
        >
          {mode === "login"
            ? "New here? Create an account"
            : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
}
