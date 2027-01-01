import {
  BarChart3,
  History,
  Lock,
  RefreshCw,
  Settings,
  ShieldCheck,
  Zap,
} from "lucide-react";
import ElectricityAccountCard from "../account/ElectricityAccountCard";
import MonthlySpendingChart from "../profile/MonthlySpendingChart";
import OtherUtilitiesSection from "../OtherUtilitiesSection";
import ProfileView from "../profile/ProfileView";
import SummaryStrip from "../SummaryStrip";
import { getAccountDetailsPath } from "../../util/utils";
import { useNavigate } from "react-router-dom";

export default function DashboardContent({ view, actions }) {
  const navigate = useNavigate();
  const openAccountDetails = (account) =>
    navigate(getAccountDetailsPath(account.accountId));
  const {
    authBannerError,
    isAuthenticated,
    activeNav,
    spendingSeries,
    electricityAccounts,
    refreshingIds,
    deletingIds,
    backendHealth,
    syncingAll,
    summary,
    error,
    accountAddStatus,
    searchQuery,
    loading,
    addingAccount,
  } = view;
  const {
    setAuthBannerError,
    setAuthModal,
    handleAddClick,
    setDeleteCandidate,
    refreshAccount,
    handleSyncAll,
    setSearchQuery,
  } = actions;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
      {authBannerError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
          <span>{authBannerError}</span>
          <button
            type="button"
            onClick={() => setAuthBannerError(null)}
            className="cursor-pointer underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {!isAuthenticated ? (
        <>
          <section className="glass-card rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-300">
                  <Zap className="h-3.5 w-3.5" /> SBPDCL Cache-First
                  Tracker
                </span>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Home Utility Tracker
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Track SBPDCL prepaid balances, recharge receipts, and
                  6-hour MongoDB-cached meter snapshots. Monthly bill
                  ledgers stay inside your Profile after signing in.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setAuthModal({ open: true, mode: "login" })
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
              >
                <Lock className="h-4 w-4" />
                Login to Add Account
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200/90 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div className="mt-2 text-sm font-semibold">
                  6-Hour DB Cache
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Serves cached snapshots first and queues Playwright only
                  when stale.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/90 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <Zap className="h-5 w-5 text-indigo-600 dark:text-cyan-400" />
                <div className="mt-2 text-sm font-semibold">
                  Multi-CA Meters
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Manage multiple electricity CA numbers with manual
                  refresh controls.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/90 bg-white/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <div className="mt-2 text-sm font-semibold">
                  Unified Profile
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Email/password and Google sign-in share one account and
                  6-month ledger.
                </p>
              </div>
            </div>
          </section>

          <OtherUtilitiesSection onAddClick={handleAddClick} />
        </>
      ) : activeNav === "profile" ? (
        <ProfileView />
      ) : activeNav === "analytics" ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-600 dark:text-cyan-400" />
            <h1 className="text-2xl font-bold">Spending Analytics</h1>
          </div>
          <MonthlySpendingChart series={spendingSeries} />
        </div>
      ) : activeNav === "history" ? (
        <section className="glass-card space-y-4 rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-indigo-600 dark:text-cyan-400" />
            <h1 className="text-xl font-bold">
              Recharge &amp; Cache History
            </h1>
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {electricityAccounts.map((acc) => (
              <ElectricityAccountCard
                key={acc.accountId}
                account={acc}
                isRefreshing={refreshingIds.has(acc.accountId)}
                isDeleting={deletingIds.has(acc.accountId)}
                onRefresh={refreshAccount}
                onDelete={setDeleteCandidate}
                onOpenDetails={openAccountDetails}
              />
            ))}
          </div>
        </section>
      ) : activeNav === "settings" ? (
        <section className="glass-card space-y-3 rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-indigo-600 dark:text-cyan-400" />
            <h1 className="text-xl font-bold">
              Cache &amp; Backend Settings
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            API Base:{" "}
            <span className="font-mono">
              {process.env.REACT_APP_API_BASE_URL ||
                "https://utility-bills-backend.onrender.com"}
            </span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Health:{" "}
            {backendHealth?.online
              ? "Connected · Online"
              : "Offline / Waking"}{" "}
            · MongoDB: {backendHealth?.mongo || "UNKNOWN"}
          </p>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Home Utility Tracker
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live utility meters and bill cycles
              </p>
            </div>
            <button
              type="button"
              onClick={handleSyncAll}
              disabled={syncingAll}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 dark:border-cyan-500/35 dark:bg-slate-900/90 dark:text-cyan-200 dark:hover:border-cyan-400"
            >
              {syncingAll ? "Syncing..." : "Sync All"}
            </button>
          </div>

          <SummaryStrip
            summary={summary}
            syncingAll={syncingAll}
            onSyncAll={handleSyncAll}
          />

          {error && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-500">
              {error}
            </div>
          )}

          {accountAddStatus?.type === "loading" && (
            <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-semibold text-indigo-700 dark:border-cyan-400/30 dark:bg-cyan-500/10 dark:text-cyan-300">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>{accountAddStatus.message}</span>
            </div>
          )}

          {accountAddStatus?.type === "success" && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {accountAddStatus.message}
            </div>
          )}

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">
                  Electricity Accounts (SBPDCL)
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {electricityAccounts.length} active
                </span>
              </div>
              <div className="relative w-full sm:w-72">
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search accounts, CA, name..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/90 dark:text-white dark:focus:border-cyan-400"
                />
              </div>
            </div>

            {(loading && electricityAccounts.length === 0) ||
            addingAccount ? (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {[0, 1].map((n) => (
                  <div
                    key={n}
                    className="glass-card h-52 animate-pulse rounded-2xl"
                  />
                ))}
              </div>
            ) : electricityAccounts.length === 0 ? (
              <div className="glass-card rounded-2xl p-8 text-center">
                <p className="text-sm font-medium">
                  No SBPDCL CA accounts linked yet.
                </p>
                <button
                  type="button"
                  onClick={() => handleAddClick("electricity")}
                  className="mt-3 cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
                >
                  + Add SBPDCL Account
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {electricityAccounts.map((acc) => (
                  <ElectricityAccountCard
                    key={acc.accountId}
                    account={acc}
                    isRefreshing={refreshingIds.has(acc.accountId)}
                    isDeleting={deletingIds.has(acc.accountId)}
                    onRefresh={refreshAccount}
                    onDelete={setDeleteCandidate}
                    onOpenDetails={openAccountDetails}
                  />
                ))}
              </div>
            )}
          </section>

          <OtherUtilitiesSection
            highlightKey={
              ["lpg", "water", "broadband"].includes(activeNav)
                ? activeNav
                : null
            }
            onAddClick={handleAddClick}
          />
        </>
      )}
    </main>
  );
}
