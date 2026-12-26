import { GoogleOAuthProvider } from "@react-oauth/google";
import {
  BarChart3,
  History,
  Lock,
  Settings,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import AddAccountModal from "./components/AddAccountModal";
import AuthModal from "./components/AuthModal";
import ElectricityAccountCard from "./components/ElectricityAccountCard";
import HistoryDrawer from "./components/HistoryDrawer";
import MonthlySpendingChart from "./components/MonthlySpendingChart";
import OtherUtilitiesSection from "./components/OtherUtilitiesSection";
import ParticleCanvas from "./components/ParticleCanvas";
import ProfileView from "./components/ProfileView";
import Sidebar from "./components/Sidebar";
import SummaryStrip from "./components/SummaryStrip";
import TopBar from "./components/TopBar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { useBackendHealth } from "./hooks/useBackendHealth";
import { useUtilityDashboard } from "./hooks/useUtilityDashboard";
import { utilitiesApi } from "./api/client";

const VALID_NAVS = new Set([
  "dashboard",
  "electricity",
  "lpg",
  "water",
  "broadband",
  "profile",
  "history",
  "analytics",
  "settings",
]);

function readHashNav() {
  const raw = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  return VALID_NAVS.has(raw) ? raw : "dashboard";
}

function DashboardShell() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { isDark } = useTheme();
  const { health: backendHealth, checkHealth } = useBackendHealth();

  const [activeNav, setActiveNav] = useState(readHashNav);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [authModal, setAuthModal] = useState({ open: false, mode: "login" });
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalType, setAddModalType] = useState("electricity");
  const [historyAccount, setHistoryAccount] = useState(null);
  const [spendingSeries, setSpendingSeries] = useState([]);

  const navigateTo = useCallback(
    (nav) => {
      if (nav === "profile" && !isAuthenticated) {
        setAuthModal({ open: true, mode: "login" });
        return;
      }
      setActiveNav(nav);
      const nextHash = nav === "dashboard" ? "" : `#${nav}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(
          null,
          "",
          nextHash || window.location.pathname,
        );
      }
    },
    [isAuthenticated],
  );

  useEffect(() => {
    const onHashChange = () => setActiveNav(readHashNav());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const {
    accounts,
    queue,
    health: dashboardHealth,
    summary,
    loading,
    syncingAll,
    refreshingIds,
    error,
    lastSyncedAt,
    fetchDashboard,
    addAccount,
    refreshAccount,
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

  const effectiveHealth = isAuthenticated ? dashboardHealth : backendHealth;

  const electricityAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts
      .filter((a) => a.utilityType === "electricity")
      .filter((a) => {
        if (activeNav === "electricity" && !q) return true;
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
  }, [accounts, searchQuery, activeNav]);

  const handleAddClick = (type = "electricity") => {
    if (!isAuthenticated) {
      setAuthModal({ open: true, mode: "login" });
      return;
    }
    setAddModalType(type);
    setAddModalOpen(true);
  };

  const handleSyncAll = async () => {
    await Promise.all([fetchDashboard({ force: true }), checkHealth()]);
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
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenAddModal={() => handleAddClick("electricity")}
            onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
            onOpenProfile={() => navigateTo("profile")}
            onOpenMobileSidebar={() => setMobileOpen(true)}
            health={backendHealth}
          />

          <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6">
            {!isAuthenticated ? (
              <>
                <section className="glass-card rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="max-w-2xl space-y-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-cyan-500/15 dark:text-cyan-300">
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
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                    >
                      <Lock className="h-4 w-4" />
                      Login to Add Account
                    </button>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
                      <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      <div className="mt-2 text-sm font-semibold">
                        6-Hour DB Cache
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Serves cached snapshots first and queues Playwright only
                        when stale.
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
                      <Zap className="h-5 w-5 text-indigo-600 dark:text-cyan-400" />
                      <div className="mt-2 text-sm font-semibold">
                        Multi-CA Meters
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Manage multiple electricity CA numbers with manual
                        refresh controls.
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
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
                      onRefresh={refreshAccount}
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
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                      Home Utility Tracker
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {lastSyncedAt
                        ? `Last synced: ${lastSyncedAt.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}`
                        : "Live utility meters and bill cycles"}
                    </p>
                  </div>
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

                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">
                      Electricity Accounts (SBPDCL)
                    </h2>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {electricityAccounts.length} active
                    </span>
                  </div>

                  {loading && electricityAccounts.length === 0 ? (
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
                        className="mt-3 cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-cyan-500 dark:text-slate-950"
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
                          onRefresh={refreshAccount}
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
        onSubmit={addAccount}
      />

      <HistoryDrawer
        account={historyAccount}
        onClose={() => setHistoryAccount(null)}
      />
    </div>
  );
}

export default function App() {
  const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || "";
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ThemeProvider>
        <AuthProvider>
          <DashboardShell />
        </AuthProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}
