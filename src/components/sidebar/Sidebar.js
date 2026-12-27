import { X, Zap } from "lucide-react";
import SidebarFooter from "./SidebarFooter";
import SidebarNavigation from "./SidebarNavigation";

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
  const isCompact = Boolean(collapsed);

  const body = (
    <div
      className={`flex h-screen ${
        isCompact ? "w-[68px]" : "w-64"
      } flex-col border-r border-slate-200/90 px-2.5 py-3.5 transition-all duration-200 dark:border-slate-800/80`}
      style={{ background: "var(--bg-sidebar)" }}
    >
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

      <SidebarNavigation
        activeNav={activeNav}
        onSelectNav={onSelectNav}
        onCloseMobile={onCloseMobile}
        onOpenAuth={onOpenAuth}
        isAuthenticated={isAuthenticated}
        isCompact={isCompact}
        electricityCount={electricityCount}
      />
      <SidebarFooter
        isCompact={isCompact}
        isAuthenticated={isAuthenticated}
        showUserFooter={showUserFooter}
        health={health}
        queue={queue}
        onToggleCollapse={onToggleCollapse}
      />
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
