import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useBackendHealth } from "../../hooks/useBackendHealth";
import { useUtilityDashboard } from "../../hooks/useUtilityDashboard";
import { utilitiesApi } from "../../api/client";
import { useLocation, useNavigate } from "react-router-dom";
import { AUTH_REQUIRED_NAVS } from "../../util/constant";
import {
  getNavFromPathname,
  getPathForNav,
  readAuthQueryError,
} from "../../util/utils";

function DashboardShell({ initialNav, accountDetailsId = null }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { health: backendHealth, checkHealth } = useBackendHealth();

  const [activeNav, setActiveNav] = useState(initialNav);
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
  const [spendingSeries, setSpendingSeries] = useState([]);

  const navigateTo = useCallback(
    (nav) => {
      if (!isAuthenticated && AUTH_REQUIRED_NAVS.has(nav)) {
        setAuthModal({ open: true, mode: "login" });
        return;
      }

      setActiveNav(nav);
      const nextPath = getPathForNav(nav);
      if (location.pathname !== nextPath || location.hash) {
        navigate({
          pathname: nextPath,
          search: location.search,
          hash: "",
        });
      }
    },
    [isAuthenticated, location, navigate],
  );

  useEffect(() => {
    if (!authBannerError) return;
    const params = new URLSearchParams(location.search);
    if (params.has("auth")) {
      params.delete("auth");
      const nextSearch = params.toString();
      navigate(
        {
          pathname: location.pathname,
          search: nextSearch ? `?${nextSearch}` : "",
          hash: location.hash,
        },
        { replace: true },
      );
    }
  }, [authBannerError, location, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      setAuthBannerError(null);
    } else if (
      !authLoading &&
      (accountDetailsId || AUTH_REQUIRED_NAVS.has(activeNav))
    ) {
      setActiveNav("dashboard");
      navigate(
        {
          pathname: getPathForNav("dashboard"),
          search: location.search,
        },
        { replace: true },
      );
    }
  }, [
    isAuthenticated,
    authLoading,
    activeNav,
    accountDetailsId,
    location.search,
    navigate,
  ]);

  useEffect(() => {
    const nav = getNavFromPathname(location.pathname);
    if (nav) setActiveNav(nav);
  }, [location.pathname]);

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
  } = useUtilityDashboard(
    isAuthenticated,
    user?.id || user?._id || user?.email,
  );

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
        accountDetailsId,
        accountDetailsAccount: accounts.find(
          (account) => account.accountId === accountDetailsId,
        ),
        accountMetadataLoading: loading,
        accountMetadataError: error,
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
