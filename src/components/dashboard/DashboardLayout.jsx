import Footer from "../commonpage/Footer";
import ParticleCanvas from "../ParticleCanvas";
import Sidebar from "../sidebar/Sidebar";
import TopBar from "../commonpage/TopBar";
import DashboardContent from "./DashboardContent";
import DashboardOverlays from "./DashboardOverlays";
import AccountDetailsPage from "../account/AccountDetailsPage";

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
    accountDetailsId,
    accountDetailsAccount,
    accountMetadataLoading,
    accountMetadataError,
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
    refreshAccount,
    setSearchQuery,
    setAddModalOpen,
    handleAddAccount,
    setAccountAddStatus,
    handleConfirmDelete,
  } = actions;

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

          {authLoading ? (
            <main
              aria-busy="true"
              aria-live="polite"
              className="flex flex-1 items-center justify-center px-4 py-6 text-sm text-slate-500 dark:text-slate-400"
            >
              Loading session...
            </main>
          ) : (
            accountDetailsId ? (
              <AccountDetailsPage
                accountId={accountDetailsId}
                account={accountDetailsAccount}
                accountMetadataLoading={accountMetadataLoading}
                accountMetadataError={accountMetadataError}
              />
            ) : (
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
                  refreshAccount,
                  handleSyncAll,
                  setSearchQuery,
                }}
              />
            )
          )}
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
      />
    </div>
  );
}
