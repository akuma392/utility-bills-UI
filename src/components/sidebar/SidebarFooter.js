import {
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getUserAvatarUrl } from "../../util/utils";

export default function SidebarFooter({
  isCompact,
  isAuthenticated,
  showUserFooter,
  health,
  queue,
  onToggleCollapse,
}) {
  const { user, logout } = useAuth();
  const avatarSrc =
    getUserAvatarUrl(user) ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user?.name || "User",
    )}&background=4f46e5&color=fff`;

  return (
    <div className="mt-auto shrink-0 space-y-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-800/80">
      {showUserFooter && isAuthenticated && (
        <div
          className={`flex items-center ${
            isCompact ? "justify-center" : "justify-between gap-2"
          } rounded-xl border border-slate-200 bg-slate-50/90 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-900/70`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <img
              src={avatarSrc}
              alt={user?.name || "User"}
              referrerPolicy="no-referrer"
              className="h-7 w-7 shrink-0 rounded-full object-cover"
            />
            {!isCompact && (
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {user?.name}
                </div>
                <div className="truncate text-[10px] text-slate-500">
                  {user?.email}
                </div>
              </div>
            )}
          </div>
          {!isCompact && (
            <button
              type="button"
              onClick={logout}
              title="Logout"
              aria-label="Logout"
              className="shrink-0 cursor-pointer rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      <div
        className={`flex items-center gap-2 px-2.5 ${
          isCompact ? "justify-center" : ""
        }`}
        title={
          health?.checking
            ? "Checking connection"
            : health?.online
              ? "Connected"
              : "Offline / Waking"
        }
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            health?.checking
              ? "animate-pulse bg-sky-500"
              : health?.online
                ? "bg-emerald-500"
                : "bg-amber-500"
          }`}
        />
        {!isCompact && (
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {health?.checking
              ? "Checking connection..."
              : health?.online
                ? "Connected"
                : "Offline / Waking"}
          </span>
        )}
      </div>

      <div
        className={`flex items-center ${
          isCompact ? "flex-col gap-1.5" : "justify-between gap-2"
        }`}
      >
        <div
          className={`flex items-center ${
            isCompact
              ? "justify-center p-2"
              : "min-w-0 flex-1 gap-2 px-2.5 py-2"
          } rounded-xl border border-emerald-500/25 bg-emerald-500/10`}
          title={`Sync Status: ${health?.mongo === "UP" ? "Fresh" : "Degraded"}`}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-emerald-400 ${
              queue?.inflightCount > 0 ? "animate-spin" : ""
            }`}
          />
          {!isCompact && (
            <div className="min-w-0">
              <div className="truncate text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                Sync: {health?.mongo === "UP" ? "Fresh" : "Degraded"}
              </div>
              <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                MongoDB Direct Cache
              </div>
            </div>
          )}
        </div>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-300 dark:hover:bg-slate-800 lg:inline-flex"
          >
            {isCompact ? (
              <ChevronsRight className="h-4 w-4" />
            ) : (
              <ChevronsLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
