import {
  BarChart3,
  History,
  Lock,
  RefreshCw,
  Settings,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import AddAccountModal from "./components/account/AddAccountModal";
import AuthModal from "./components/auth/AuthModal";
import ElectricityAccountCard from "./components/account/ElectricityAccountCard";
import Footer from "./components/commonpage/Footer";
import HistoryDrawer from "./components/HistoryDrawer";
import MonthlySpendingChart from "./components/profile/MonthlySpendingChart";
import OtherUtilitiesSection from "./components/OtherUtilitiesSection";
import ParticleCanvas from "./components/ParticleCanvas";
import ProfileView from "./components/profile/ProfileView";
import Sidebar from "./components/sidebar/Sidebar";
import SummaryStrip from "./components/SummaryStrip";
import TopBar from "./components/commonpage/TopBar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { useBackendHealth } from "./hooks/useBackendHealth";
import { useUtilityDashboard } from "./hooks/useUtilityDashboard";
import { utilitiesApi } from "./api/client";
import { readAuthQueryError, readHashNav } from "./util/utils";

function DashboardShell() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { isDark } = useTheme();
  const { health: backendHealth, checkHealth } = useBackendHealth();

  const [activeNav, setActiveNav] = useState(readHashNav);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [authModal, setAuthModal] = useState({ open: false, mode: "login" });
  const [authBannerError, setAuthBannerError] = useState(() =>
    readAuthQueryError(),
  );
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalType, setAddModalType] = useState("electricity");
  const [accountAddStatus, setAccountAddStatus] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [deletingIds, setDeletingIds] = useState(() => new Set());
  const [accountDeletedToast, setAccountDeletedToast] = useState(null);
  const [historyAccount, setHistoryAccount] = useState(null);
  const [spendingSeries, setSpendingSeries] = useState([]);

  const navigateTo = useCallback(
    (nav) => {
      if (
        !isAuthenticated &&
        [
          "profile",
          "history",
          "analytics",
          "settings",
          "electricity",
          "lpg",
          "water",
          "broadband",
        ].includes(nav)
      ) {
        setAuthModal({ open: true, mode: "login" });
        return;
      }

      setActiveNav(nav);
      const nextHash = nav === "dashboard" ? "" : `#${nav}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}${nextHash}`,
        );
      }
    },
    [isAuthenticated],
  );

  useEffect(() => {
    if (!authBannerError) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("auth")) {
      params.delete("auth");
      const nextSearch = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`,
      );
    }
  }, [authBannerError]);

  useEffect(() => {
    if (isAuthenticated) {
      setAuthBannerError(null);
    } else if (
      [
        "profile",
        "history",
        "analytics",
        "settings",
        "electricity",
        "lpg",
        "water",
        "broadband",
      ].includes(activeNav)
    ) {
      setActiveNav("dashboard");
    }
  }, [isAuthenticated, activeNav]);

  useEffect(() => {
    const onHashChange = () => setActiveNav(readHashNav());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const {
    accounts,
    queue,
    summary,
    loading,
    syncingAll,
    refreshingIds,
    error,
    addingAccount,
    addAccount,
    deleteAccount,
    refreshAccount,
    syncAllAccounts,
  } = useUtilityDashboard(isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      setSpendingSeries([]);
      return;
    }
    if (activeNav === "analytics" || activeNav === "history") {
      utilitiesApi
        .getSpending(6)
        .then((res) => setSpendingSeries(res.months || []))
        .catch(() => setSpendingSeries([]));
    }
  }, [isAuthenticated, activeNav]);

  const effectiveHealth = backendHealth;

  const electricityAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts
      .filter((a) => a.utilityType === "electricity")
      .filter((a) => {
        if (!q) return true;
        return (
          String(a.accountNumber).toLowerCase().includes(q) ||
          String(a.data?.consumerName || "")
            .toLowerCase()
            .includes(q) ||
          String(a.label || "")
            .toLowerCase()
            .includes(q)
        );
      });
  }, [accounts, searchQuery]);

  const handleAddClick = (type = "electricity") => {
    if (!isAuthenticated) {
      setAuthModal({ open: true, mode: "login" });
      return;
    }
    setAddModalType(type);
    setAddModalOpen(true);
  };

  const handleAddAccount = async (payload) => {
    setAddModalOpen(false);
    navigateTo("dashboard");
    setAccountAddStatus({
      type: "loading",
      message: `Validating CA ${payload.accountNumber} through the live meter...`,
    });

    try {
      const res = await addAccount(payload);
      setAccountAddStatus({
        type: "success",
        message: `CA ${res.account?.accountNumber || payload.accountNumber} added successfully.`,
      });
      window.setTimeout(() => setAccountAddStatus(null), 5000);
    } catch (err) {
      setAccountAddStatus({
        type: "invalid",
        message:
          err.message ||
          "Invalid account number or meter data could not be verified.",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return;
    const accountId = deleteCandidate.accountId;
    setDeletingIds((prev) => new Set(prev).add(accountId));
    setDeleteCandidate(null);

    try {
      const res = await deleteAccount(accountId);
      navigateTo("dashboard");
      setAccountDeletedToast(
        res?.accountId
          ? `Account ${deleteCandidate.accountNumber || res.accountId} removed`
          : "Account removed",
      );
      window.setTimeout(() => setAccountDeletedToast(null), 7000);
    } catch {
      setAccountDeletedToast("Could not remove account");
      window.setTimeout(() => setAccountDeletedToast(null), 7000);
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(accountId);
        return next;
      });
    }
  };

  const handleSyncAll = async () => {
    await Promise.all([
      syncAllAccounts(),
      checkHealth(),
    ]);
  };

  if (authLoading) {
    return (
      <div className="relative min-h-screen">
        <ParticleCanvas isDark={isDark} />
        <div className="relative z-10 flex min-h-screen items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          Loading session...
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <ParticleCanvas isDark={isDark} />

      <div className="relative z-10 flex min-h-screen">
        <Sidebar
          activeNav={activeNav}
          onSelectNav={navigateTo}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          health={effectiveHealth}
          queue={queue}
          electricityCount={isAuthenticated ? electricityAccounts.length : 0}
          isAuthenticated={isAuthenticated}
          onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          showUserFooter={activeNav === "profile" || !isDark}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            onOpenAddModal={() => handleAddClick("electricity")}
            onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
            onOpenProfile={() => navigateTo("profile")}
            onOpenMobileSidebar={() => setMobileOpen(true)}
            health={backendHealth}
          />

          <div className="border-b border-slate-200/80 bg-white/70 px-4 py-2 dark:border-slate-800/80 dark:bg-slate-950/50 sm:px-6">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  backendHealth?.online
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-300"
                    : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-300"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    backendHealth?.checking
                      ? "animate-pulse bg-sky-500"
                      : backendHealth?.online
                        ? "bg-emerald-500"
                        : "bg-amber-500"
                  }`}
                />
                <span>
                  {backendHealth?.checking
                    ? "Checking..."
                    : backendHealth?.online
                      ? backendHealth?.mongo === "UP"
                        ? "Connected · Online"
                        : "Connected · Online (Cache)"
                      : "Waking / Offline"}
                </span>
              </span>
              <span className="text-[11px] text-slate-400">
                MongoDB: {backendHealth?.mongo || "UNKNOWN"}
              </span>
            </div>
          </div>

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
                      onOpenHistory={setHistoryAccount}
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
                          onOpenHistory={setHistoryAccount}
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
          <Footer />
        </div>
      </div>

      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((s) => ({ ...s, open: false }))}
      />

      <AddAccountModal
        open={addModalOpen}
        defaultType={addModalType}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleAddAccount}
      />

      {accountAddStatus?.type === "invalid" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="invalid-account-title"
            className="glass-card w-full max-w-sm rounded-2xl border border-rose-500/30 p-5 shadow-2xl"
          >
            <h3
              id="invalid-account-title"
              className="text-base font-bold text-rose-600 dark:text-rose-400"
            >
              Invalid Account Number
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {accountAddStatus.message}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAccountAddStatus(null)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountAddStatus(null);
                  handleAddClick("electricity");
                }}
                className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white dark:bg-cyan-400 dark:text-slate-950"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteCandidate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="glass-card w-full max-w-sm rounded-2xl border border-rose-500/30 p-5 shadow-2xl"
          >
            <h3
              id="delete-account-title"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              Delete Electricity Account?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              CA {deleteCandidate.accountNumber} will be permanently removed.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {accountDeletedToast && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-emerald-500/30 bg-slate-950 px-4 py-3 text-xs font-semibold text-emerald-300 shadow-2xl"
        >
          {accountDeletedToast}
        </div>
      )}

      <HistoryDrawer
        account={historyAccount}
        onClose={() => setHistoryAccount(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DashboardShell />
      </AuthProvider>
    </ThemeProvider>
  );
}
