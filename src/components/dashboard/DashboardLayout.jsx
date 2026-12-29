import Footer from "../commonpage/Footer";
import ParticleCanvas from "../ParticleCanvas";
import Sidebar from "../sidebar/Sidebar";
import TopBar from "../commonpage/TopBar";
import DashboardContent from "./DashboardContent";
import DashboardOverlays from "./DashboardOverlays";

export default function DashboardLayout({ state, actions }) {
  const {
    authLoading,
    isDark,
    isAuthenticated,
    activeNav,
    mobileOpen,
    searchQuery,
    sidebarCollapsed,
    authModal,
    addModalOpen,
    addModalType,
    accountAddStatus,
    deleteCandidate,
    accountDeletedToast,
    historyAccount,
    authBannerError,
    spendingSeries,
    electricityAccounts,
    refreshingIds,
    deletingIds,
    queue,
    backendHealth,
    syncingAll,
    summary,
    error,
    loading,
    addingAccount,
  } = state;
  const {
    navigateTo,
    setMobileOpen,
    setAuthModal,
    setSidebarCollapsed,
    handleAddClick,
    handleSyncAll,
    setAuthBannerError,
    setDeleteCandidate,
    setHistoryAccount,
    refreshAccount,
    setSearchQuery,
    setAddModalOpen,
    handleAddAccount,
    setAccountAddStatus,
    handleConfirmDelete,
  } = actions;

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
          health={backendHealth}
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

          <DashboardContent
            view={{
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
            }}
            actions={{
              setAuthBannerError,
              setAuthModal,
              handleAddClick,
              setDeleteCandidate,
              setHistoryAccount,
              refreshAccount,
              handleSyncAll,
              setSearchQuery,
            }}
          />
          <Footer />
        </div>
      </div>

      <DashboardOverlays
        authModal={authModal}
        setAuthModal={setAuthModal}
        addModalOpen={addModalOpen}
        addModalType={addModalType}
        setAddModalOpen={setAddModalOpen}
        handleAddAccount={handleAddAccount}
        accountAddStatus={accountAddStatus}
        setAccountAddStatus={setAccountAddStatus}
        handleAddClick={handleAddClick}
        deleteCandidate={deleteCandidate}
        setDeleteCandidate={setDeleteCandidate}
        handleConfirmDelete={handleConfirmDelete}
        accountDeletedToast={accountDeletedToast}
        historyAccount={historyAccount}
        setHistoryAccount={setHistoryAccount}
      />
    </div>
  );
}
