import { LogOut, Menu, Moon, Plus, Sun, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getUserAvatarUrl } from "../../util/utils";

export default function TopBar({
  onOpenAddModal,
  onOpenAuth,
  onOpenProfile,
  onOpenMobileSidebar,
}) {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const avatarUrl = getUserAvatarUrl(user);

  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-2.5 shadow-sm dark:border-slate-800/80 sm:px-4 sm:py-3"
      style={{ background: "var(--bg-header)" }}
    >
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>

      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 shadow-sm transition-all duration-150 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-slate-800 dark:hover:text-cyan-300 sm:px-3"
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
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-sm transition-all duration-150 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-slate-800 sm:px-3.5"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth("signup")}
              className="cursor-pointer rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-150 hover:bg-indigo-700 active:scale-95 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300 sm:px-3.5"
            >
              Signup
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-150 hover:bg-indigo-700 active:scale-95 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300 sm:px-3.5"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Account</span>
            </button>

            <button
              type="button"
              onClick={onOpenProfile}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition-all duration-150 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-cyan-400 dark:hover:bg-slate-800 sm:px-3"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={user.name}
                  referrerPolicy="no-referrer"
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
