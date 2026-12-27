import { Lock } from "lucide-react";
import { NAV_ITEMS } from "../../util/constant";

export default function SidebarNavigation({
  activeNav,
  onSelectNav,
  onCloseMobile,
  onOpenAuth,
  isAuthenticated,
  isCompact,
  electricityCount,
}) {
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

  return (
    <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-0.5">
      <div className="space-y-0.5">
        {!isCompact && (
          <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Dashboard
          </div>
        )}
        {visibleItems
          .filter((item) => item.section === "main")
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
              .filter((item) => item.section === "util")
              .map(renderNavButton)}
          </div>

          <div className="space-y-0.5 border-t border-slate-200/70 pt-2.5 dark:border-slate-800/80">
            {!isCompact && (
              <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Account &amp; Data
              </div>
            )}
            {visibleItems
              .filter((item) => item.section === "user")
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
  );
}
