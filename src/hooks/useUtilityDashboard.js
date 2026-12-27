import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { utilitiesApi } from "../api/client";

export function useUtilityDashboard(enabled) {
  const [accounts, setAccounts] = useState([]);
  const [queue, setQueue] = useState({ pending: 0, size: 0, inflightCount: 0 });
  const [health] = useState({ status: "ok", mongo: "UP" });
  const [loading, setLoading] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const [refreshingIds, setRefreshingIds] = useState(() => new Set());
  const [error, setError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const initialLoadStarted = useRef(false);

  const fetchDashboard = useCallback(
    async ({ force = false, silent = false } = {}) => {
      if (!enabled) return false;
      if (!silent) {
        if (force) setSyncingAll(true);
        else setLoading(true);
      }
      setError(null);

      try {
        const accRes = await utilitiesApi.getAccounts({ force });
        const nextAccounts = accRes.accounts || [];
        setAccounts(nextAccounts);
        setQueue(accRes.queue || { pending: 0, size: 0, inflightCount: 0 });
        setLastSyncedAt(new Date());

        return nextAccounts.some((a) =>
          ["queued", "refreshing", "stale_refreshing"].includes(a.status)
        );
      } catch (err) {
        setError(err.message || "Failed to load utility accounts");
        return false;
      } finally {
        setLoading(false);
        setSyncingAll(false);
      }
    },
    [enabled]
  );

  useEffect(() => {
    if (!enabled) {
      initialLoadStarted.current = false;
      setAccounts([]);
      return;
    }

    if (!initialLoadStarted.current) {
      initialLoadStarted.current = true;
      fetchDashboard({ force: false });
    }
  }, [enabled, fetchDashboard]);

  const addAccount = async (payload) => {
    const res = await utilitiesApi.addAccount(payload);
    await fetchDashboard({ force: false, silent: true });
    return res;
  };

  const refreshAccount = useCallback(async (accountId) => {
    setRefreshingIds((prev) => new Set(prev).add(accountId));
    setError(null);
    try {
      const res = await utilitiesApi.refreshAccount(accountId);
      if (res?.account) {
        setAccounts((prev) =>
          prev.map((acc) =>
            acc.accountId === accountId ? res.account : acc,
          ),
        );
        setLastSyncedAt(new Date());
      }
      if (res?.error) setError(res.error);
      return res;
    } catch (err) {
      setError(err.message || "Playwright refresh failed.");
      throw err;
    } finally {
      setRefreshingIds((prev) => {
        const next = new Set(prev);
        next.delete(accountId);
        return next;
      });
    }
  }, []);

  const syncAllAccounts = useCallback(async () => {
    setSyncingAll(true);
    setError(null);
    try {
      const res = await utilitiesApi.refreshAllAccounts();
      setAccounts(res.accounts || []);
      setLastSyncedAt(new Date());
    } catch (err) {
      setError(err.message || "Sync all failed.");
    } finally {
      setSyncingAll(false);
    }
  }, []);

  const summary = useMemo(() => {
    const electricityAccounts = accounts.filter((a) => a.utilityType === "electricity");
    const totalOutstanding = accounts.reduce(
      (sum, a) => sum + Number(a.data?.outstandingAmount ?? 0),
      0
    );
    const totalPrepaidBalance = accounts.reduce(
      (sum, a) => sum + Number(a.data?.availableBalance ?? 0),
      0
    );
    const latestRecharge = accounts
      .map((a) => a.data?.lastRecharge)
      .filter((r) => r && Number(r.amount) > 0)
      .sort((a, b) =>
        String(b.collectionDate || "").localeCompare(String(a.collectionDate || ""))
      )[0];

    return {
      totalOutstanding,
      totalPrepaidBalance,
      lastRechargeAmount: Number(latestRecharge?.amount ?? 0),
      activeCount: electricityAccounts.length,
      providerLabel: electricityAccounts[0]?.provider?.toUpperCase() || "SBPDCL",
    };
  }, [accounts]);

  return {
    accounts,
    queue,
    health,
    summary,
    loading,
    syncingAll,
    refreshingIds,
    error,
    lastSyncedAt,
    fetchDashboard,
    addAccount,
    refreshAccount,
    syncAllAccounts,
  };
}