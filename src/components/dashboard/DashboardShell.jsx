import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useBackendHealth } from "../../hooks/useBackendHealth";
import { useUtilityDashboard } from "../../hooks/useUtilityDashboard";
import { utilitiesApi } from "../../api/client";
import { readAuthQueryError, readHashNav } from "../../util/utils";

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

  return (
    <DashboardLayout
      state={{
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
      }}
      actions={{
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
      }}
    />
  );
}

export default DashboardShell;
