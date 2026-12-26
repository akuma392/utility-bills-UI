import { LogOut, Menu, Moon, Plus, Search, Sun, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function TopBar({
  searchQuery,
  onSearchChange,
  onOpenAddModal,
  onOpenAuth,
  onOpenProfile,
  onOpenMobileSidebar,
  health,
}) {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const isOnline = Boolean(health?.online);
  const statusLabel = health?.checking
    ? "Checking Backend..."
    : isOnline
      ? health?.mongo === "UP"
        ? "Connected · Online"
        : "Connected · Online (Cache)"
      : "Backend Waking / Offline";

  return (
    <header
      className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 shadow-sm dark:border-slate-800/80"
      style={{ background: "var(--bg-header)" }}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="cursor-pointer rounded-lg border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
            isOnline
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-300"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              health?.checking
                ? "animate-pulse bg-sky-500"
                : isOnline
                  ? "bg-emerald-500"
                  : "bg-amber-500"
            }`}
          />
          {statusLabel}
        </span>
      </div>

      {isAuthenticated && (
        <div className="relative hidden w-64 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search accounts, CA, name..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-900/80 dark:text-white dark:focus:border-cyan-500"
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-sm transition-all duration-150 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-slate-800 dark:hover:text-cyan-300"
          title="Toggle light or dark theme"
        >
          {isDark ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-indigo-600" />
          )}
          <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
        </button>

        {!isAuthenticated ? (
          <>
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-sm transition-all duration-150 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-slate-800"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth("signup")}
              className="cursor-pointer rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-150 hover:bg-indigo-700 active:scale-95 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              Signup
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-150 hover:bg-indigo-700 active:scale-95 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              <Plus className="h-4 w-4" />
              <span>Add Account</span>
            </button>

            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition-all duration-150 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-slate-800"
            >
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : (
                <User className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {user?.name || "Profile"}
              </span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-white px-2.5 py-2 text-xs font-semibold text-rose-600 transition-all duration-150 hover:border-rose-400 hover:bg-rose-50 active:scale-95 dark:border-rose-500/35 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </header>
  );
}
