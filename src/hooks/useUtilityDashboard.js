import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { utilitiesApi } from "../api/client";

export function useUtilityDashboard(enabled) {
  const [accounts, setAccounts] = useState([]);
  const [queue, setQueue] = useState({ pending: 0, size: 0, inflightCount: 0 });
  const [health] = useState({ status: "ok", mongo: "UP" });
  const [loading, setLoading] = useState(false);
  const [addingAccount, setAddingAccount] = useState(false);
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

        return nextAccounts;
      } catch (err) {
        setError(err.message || "Failed to load utility accounts");
        return [];
      } finally {
        if (!silent) setLoading(false);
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
    setAddingAccount(true);
    setLoading(true);
    setError(null);
    try {
      const res = await utilitiesApi.addAccount(payload);
      if (res?.error || res?.valid === false) {
        throw new Error(res.error || "Invalid account number");
      }

      const mongoAccount = res?.account || null;
      const snapshot = res?.snapshot || null;
      const responseAccount = snapshot
        ? {
            accountId: snapshot.accountId || mongoAccount?._id,
            utilityType: snapshot.utilityType || mongoAccount?.utilityType || payload.utilityType,
            provider: snapshot.provider || mongoAccount?.provider || payload.provider,
            accountNumber: snapshot.accountNumber || mongoAccount?.accountNumber || payload.accountNumber,
            label: snapshot.label || mongoAccount?.label,
            data: snapshot.data || {},
            fetchedAt: snapshot.fetchedAt,
            fetchedAtReadable: snapshot.fetchedAtReadable,
            cacheExpiresAt: snapshot.cacheExpiresAt,
            cacheExpiresAtReadable: snapshot.cacheExpiresAtReadable,
            isStale: snapshot.isStale,
            dataStatus: snapshot.dataStatus,
            source: snapshot.source,
            sourceLabel: snapshot.sourceLabel,
            status: snapshot.status || snapshot.dataStatus || "ready",
            lastError: snapshot.lastError,
          }
        : res?.accountId
          ? {
              accountId: res.accountId,
              accountNumber: res.accountNumber || payload.accountNumber,
              utilityType: res.utilityType || payload.utilityType,
              provider: res.provider || payload.provider,
              label: res.label,
              data: res.data || {},
              status: res.status || "ready",
            }
          : mongoAccount
            ? {
                accountId: mongoAccount._id,
                accountNumber: mongoAccount.accountNumber,
                utilityType: mongoAccount.utilityType,
                provider: mongoAccount.provider,
                label: mongoAccount.label,
                data: {},
                status: mongoAccount.cacheStatus || "ready",
              }
            : null;

      if (responseAccount) {
        setAccounts((prev) => {
          const accountId = responseAccount.accountId;
          const index = prev.findIndex(
            (account) => account.accountId === accountId,
          );
          if (index === -1) return [...prev, responseAccount];
          return prev.map((account) =>
            account.accountId === accountId ? responseAccount : account,
          );
        });
        return { ...res, account: responseAccount };
      }

      await fetchDashboard({ force: false, silent: true });
      return res;
    } finally {
      setAddingAccount(false);
      setLoading(false);
    }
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

  const deleteAccount = useCallback(async (accountId) => {
    setError(null);
    try {
      const res = await utilitiesApi.deleteAccount(accountId);
      if (res?.removed) {
        setAccounts((prev) =>
          prev.filter((account) => account.accountId !== accountId),
        );
      }
      return res;
    } catch (err) {
      setError(err.message || "Could not delete account.");
      throw err;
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
    addingAccount,
    syncingAll,
    refreshingIds,
    error,
    lastSyncedAt,
    fetchDashboard,
    addAccount,
    deleteAccount,
    refreshAccount,
    syncAllAccounts,
  };
}