import {
  BarChart3,
  ChevronDown,
  Droplets,
  Flame,
  History,
  LayoutGrid,
  RefreshCw,
  Settings,
  User,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

export default function Sidebar({
  activeNav,
  onSelectNav,
  mobileOpen,
  onCloseMobile,
  health,
  queue,
  electricityCount,
  isAuthenticated,
}) {
  const [dashOpen, setDashOpen] = useState(true);
  const [utilOpen, setUtilOpen] = useState(true);

  const itemClass = (active) =>
    `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      active
        ? "border border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:border-cyan-400/35 dark:bg-cyan-500/15 dark:text-cyan-300"
        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
    }`;

  const body = (
    <div
      className="flex h-full w-64 flex-col justify-between border-r border-slate-200/80 px-3.5 py-4 dark:border-slate-800/80"
      style={{ background: "var(--bg-sidebar)" }}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:bg-cyan-500/15 dark:text-cyan-400 dark:ring-cyan-400/30">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                UtilitySync
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Home Utility Bills Tracker
              </div>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <button
            onClick={() => setDashOpen((v) => !v)}
            className="mb-1.5 flex w-full items-center justify-between px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400"
          >
            <span>Dashboard</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition ${dashOpen ? "" : "-rotate-90"}`}
            />
          </button>
          {dashOpen && (
            <button
              onClick={() => {
                onSelectNav("dashboard");
                onCloseMobile();
              }}
              className={itemClass(activeNav === "dashboard")}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Dashboard</span>
            </button>
          )}
        </div>

        <div>
          <button
            onClick={() => setUtilOpen((v) => !v)}
            className="mb-1.5 flex w-full items-center justify-between px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400"
          >
            <span>Utilities</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition ${utilOpen ? "" : "-rotate-90"}`}
            />
          </button>
          {utilOpen && (
            <div className="space-y-1">
              <button
                onClick={() => {
                  onSelectNav("electricity");
                  onCloseMobile();
                }}
                className={itemClass(activeNav === "electricity")}
              >
                <Zap className="h-4 w-4" />
                <span className="flex-1 text-left">Electricity</span>
                {electricityCount > 0 && (
                  <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">
                    {electricityCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => {
                  onSelectNav("lpg");
                  onCloseMobile();
                }}
                className={itemClass(activeNav === "lpg")}
              >
                <Flame className="h-4 w-4" />
                <span>LPG Gas</span>
              </button>
              <button
                onClick={() => {
                  onSelectNav("water");
                  onCloseMobile();
                }}
                className={itemClass(activeNav === "water")}
              >
                <Droplets className="h-4 w-4" />
                <span>Water</span>
              </button>
              <button
                onClick={() => {
                  onSelectNav("broadband");
                  onCloseMobile();
                }}
                className={itemClass(activeNav === "broadband")}
              >
                <Wifi className="h-4 w-4" />
                <span>Broadband</span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-1 border-t border-slate-200/80 pt-3 dark:border-slate-800/80">
          {isAuthenticated && (
            <button
              onClick={() => {
                onSelectNav("profile");
                onCloseMobile();
              }}
              className={itemClass(activeNav === "profile")}
            >
              <User className="h-4 w-4" />
              <span>Profile &amp; Bills</span>
            </button>
          )}
          <button
            onClick={() => {
              onSelectNav("history");
              onCloseMobile();
            }}
            className={itemClass(activeNav === "history")}
          >
            <History className="h-4 w-4" />
            <span>History</span>
          </button>
          <button
            onClick={() => {
              onSelectNav("analytics");
              onCloseMobile();
            }}
            className={itemClass(activeNav === "analytics")}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Analytics</span>
          </button>
          <button
            onClick={() => {
              onSelectNav("settings");
              onCloseMobile();
            }}
            className={itemClass(activeNav === "settings")}
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 dark:border-cyan-500/30 dark:bg-cyan-500/10">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-cyan-300">
          <RefreshCw
            className={`h-3.5 w-3.5 ${queue.inflightCount > 0 ? "animate-spin" : ""}`}
          />
          <span>
            Sync Status: {health?.mongo === "UP" ? "Fresh" : "Degraded"}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
          MongoDB Direct Cache
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{body}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/55" onClick={onCloseMobile} />
          <div className="relative z-10">{body}</div>
        </div>
      )}
    </>
  );
}
