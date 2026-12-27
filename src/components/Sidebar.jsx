import {
  BarChart3,
  ChevronsLeft,
  ChevronsRight,
  Droplets,
  Flame,
  History,
  LayoutGrid,
  Lock,
  LogOut,
  RefreshCw,
  Settings,
  User,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid, section: "main" },
  {
    id: "electricity",
    label: "Electricity",
    icon: Zap,
    section: "util",
    badge: true,
  },
  { id: "lpg", label: "LPG Gas", icon: Flame, section: "util" },
  { id: "water", label: "Water", icon: Droplets, section: "util" },
  { id: "broadband", label: "Broadband", icon: Wifi, section: "util" },
  { id: "profile", label: "Profile & Bills", icon: User, section: "user" },
  { id: "history", label: "History", icon: History, section: "user" },
  { id: "analytics", label: "Analytics", icon: BarChart3, section: "user" },
  { id: "settings", label: "Settings", icon: Settings, section: "user" },
];

export default function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
  health,
  queue,
  electricityCount,
  isAuthenticated,
  onOpenAuth,
  collapsed = false,
  onToggleCollapse,
  showUserFooter = true,
}) {
  const { user, logout } = useAuth();
  const isCompact = Boolean(collapsed);

  const visibleItems = isAuthenticated
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.id === "dashboard");

  const itemClass = (active) =>
    `relative flex w-full cursor-pointer items-center ${
      isCompact ? "justify-center px-0 py-2" : "gap-2.5 px-3 py-1.5"
    } rounded-xl text-sm font-medium transition ${
      active
        ? "border border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-cyan-400/40 dark:bg-cyan-500/15 dark:text-cyan-300"
        : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
    }`;

  const renderNavButton = (item) => {
    const Icon = item.icon;
    const active = activeNav === item.id;
    return (
      <button
        key={item.id}
        type="button"
        title={isCompact ? item.label : undefined}
        onClick={() => {
          onSelectNav(item.id);
          onCloseMobile();
        }}
        className={itemClass(active)}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!isCompact && <span className="flex-1 text-left">{item.label}</span>}
        {item.badge && electricityCount > 0 && (
          <span
            className={
              isCompact
                ? "absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cyan-500/25 px-1 text-[10px] font-bold text-cyan-300 ring-1 ring-cyan-400/40"
                : "rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-cyan-500/20 dark:text-cyan-300"
            }
          >
            {electricityCount}
          </span>
        )}
      </button>
    );
  };

  const avatarSrc =
    user?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user?.name || "User",
    )}&background=4f46e5&color=fff`;

  const body = (
    <div
      className={`flex h-screen ${
        isCompact ? "w-[68px]" : "w-64"
      } flex-col border-r border-slate-200/90 px-2.5 py-3.5 transition-all duration-200 dark:border-slate-800/80`}
      style={{ background: "var(--bg-sidebar)" }}
    >
      {/* Top Brand */}
      <div
        className={`flex shrink-0 items-center ${
          isCompact ? "justify-center" : "justify-between px-1"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onSelectNav("dashboard");
            onCloseMobile();
          }}
          className="flex cursor-pointer items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm dark:bg-cyan-500/15 dark:text-cyan-300 dark:ring-1 dark:ring-cyan-400/40">
            <Zap className="h-4 w-4" />
          </div>
          {!isCompact && (
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                UtilitySync
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Home Utility Bills Tracker
              </div>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-0.5">
        <div className="space-y-0.5">
          {!isCompact && (
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Dashboard
            </div>
          )}
          {visibleItems
            .filter((i) => i.section === "main")
            .map(renderNavButton)}
        </div>

        {isAuthenticated ? (
          <>
            <div className="space-y-0.5 border-t border-slate-200/70 pt-2.5 dark:border-slate-800/80">
              {!isCompact && (
                <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Utilities
                </div>
              )}
              {visibleItems
                .filter((i) => i.section === "util")
                .map(renderNavButton)}
            </div>

            <div className="space-y-0.5 border-t border-slate-200/70 pt-2.5 dark:border-slate-800/80">
              {!isCompact && (
                <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Account &amp; Data
                </div>
              )}
              {visibleItems
                .filter((i) => i.section === "user")
                .map(renderNavButton)}
            </div>
          </>
        ) : (
          !isCompact && (
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3 dark:border-cyan-500/25 dark:bg-cyan-500/10">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-cyan-300">
                <Lock className="h-3.5 w-3.5" />
                <span>Guest locked prompt</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                Sign in to unlock meters, history, and 6-month ledger.
              </p>
              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onOpenAuth?.("login");
                }}
                className="mt-2 w-full cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-cyan-400 dark:text-slate-950"
              >
                Login Now
              </button>
            </div>
          )
        )}
      </div>

      {/* Pinned Bottom User Row + MongoDB Sync + Collapse Toggle */}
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
    </div>
  );

  return (
    <>
      <aside
        className={`hidden shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen ${
          isCompact ? "w-[68px]" : "w-64"
        }`}
      >
        {body}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
          />
          <div className="relative z-10">{body}</div>
        </div>
      )}
    </>
  );
}
