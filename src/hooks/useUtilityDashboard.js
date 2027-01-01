import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SESSION_TTL_MS, utilitiesApi } from "../api/client";
import { DEFAULT_HEALTH, ELECTRICITY_CACHE_PREFIX } from "../util/constant";

function getElectricityCacheKey(owner) {
  return `${ELECTRICITY_CACHE_PREFIX}${encodeURIComponent(owner)}`;
}

function readCachedElectricityAccounts(owner) {
  if (!owner) return null;
  const key = getElectricityCacheKey(owner);
  const cached = localStorage.getItem(key);
  if (!cached) return null;

  try {
    const cache = JSON.parse(cached);
    if (
      !Array.isArray(cache.accounts) ||
      !Number.isFinite(cache.expiresAt) ||
      cache.expiresAt <= Date.now()
    ) {
      localStorage.removeItem(key);
      return null;
    }
    return cache.accounts.filter(
      (account) =>
        account &&
        typeof account === "object" &&
        account.utilityType === "electricity" &&
        account.accountId,
    );
  } catch {
    localStorage.removeItem(key);
    return null;
  }
}

function writeCachedElectricityAccounts(owner, accounts) {
  if (!owner) return;
  const electricityAccounts = accounts.filter(
    (account) => account.utilityType === "electricity",
  );
  const key = getElectricityCacheKey(owner);
  if (electricityAccounts.length === 0) {
    localStorage.removeItem(key);
    return;
  }

  localStorage.setItem(
    key,
    JSON.stringify({
      accounts: electricityAccounts,
      expiresAt: Date.now() + SESSION_TTL_MS,
    }),
  );
}

function getAvailableBalance(account) {
  const value = account?.data?.availableBalance ?? account?.data?.balance;
  if (value == null || value === "") return null;
  const numericBalance = Number(value);
  return Number.isNaN(numericBalance) ? value : numericBalance;
}

function keepCachedAccountsWhenBalanceMatches(accounts, cachedAccounts) {
  const cachedById = new Map(
    cachedAccounts
      .filter((account) => account.accountId)
      .map((account) => [String(account.accountId), account]),
  );
  const cachedByNumber = new Map(
    cachedAccounts
      .filter((account) => account.accountNumber)
      .map((account) => [String(account.accountNumber), account]),
  );

  return accounts.map((account) => {
    if (account.utilityType !== "electricity") return account;

    const cachedAccount =
      cachedById.get(String(account.accountId)) ||
      cachedByNumber.get(String(account.accountNumber));
    if (
      cachedAccount &&
      getAvailableBalance(cachedAccount) === getAvailableBalance(account)
    ) {
      return cachedAccount;
    }
    return account;
  });
}

export function useUtilityDashboard(enabled, cacheOwner) {
  const [accounts, setAccounts] = useState([]);
  const [hydratedOwner, setHydratedOwner] = useState(null);
  const [queue, setQueue] = useState({ pending: 0, size: 0, inflightCount: 0 });
  const [loading, setLoading] = useState(false);
  const [addingAccount, setAddingAccount] = useState(false);
  const [syncingAll, setSyncingAll] = useState(false);
  const [refreshingIds, setRefreshingIds] = useState(() => new Set());
  const [error, setError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const lastLoadedOwner = useRef(null);
  const activeCacheOwner = useRef(null);

  const fetchDashboard = useCallback(
    async ({ force = false, silent = false } = {}) => {
      if (!enabled || !cacheOwner) return false;
      if (!silent) {
        if (force) setSyncingAll(true);
        else setLoading(true);
      }
      setError(null);

      try {
        const accRes = await utilitiesApi.getAccounts({ force });
        if (activeCacheOwner.current !== cacheOwner) return false;
        const freshAccounts = Array.isArray(accRes.accounts)
          ? accRes.accounts
          : [];
        const cachedAccounts = readCachedElectricityAccounts(cacheOwner) || [];
        const nextAccounts = keepCachedAccountsWhenBalanceMatches(
          freshAccounts,
          cachedAccounts,
        );
        setAccounts(nextAccounts);
        setQueue(accRes.queue || { pending: 0, size: 0, inflightCount: 0 });
        setLastSyncedAt(new Date());

        return nextAccounts;
      } catch (err) {
        if (activeCacheOwner.current === cacheOwner) {
          setError(err.message || "Failed to load utility accounts");
        }
        return [];
      } finally {
        if (activeCacheOwner.current === cacheOwner) {
          if (!silent) setLoading(false);
          setSyncingAll(false);
        }
      }
    },
    [enabled, cacheOwner],
  );

  useLayoutEffect(() => {
    if (!enabled || !cacheOwner) {
      activeCacheOwner.current = null;
      lastLoadedOwner.current = null;
      setAccounts([]);
      setLoading(false);
      setHydratedOwner(null);
      return;
    }

    activeCacheOwner.current = cacheOwner;
    if (lastLoadedOwner.current === cacheOwner) return;

    lastLoadedOwner.current = cacheOwner;
    const cachedAccounts = readCachedElectricityAccounts(cacheOwner) || [];
    setAccounts(cachedAccounts);
    setLoading(cachedAccounts.length === 0);
    setHydratedOwner(cacheOwner);
    fetchDashboard({ force: false, silent: cachedAccounts.length > 0 });
  }, [enabled, cacheOwner, fetchDashboard]);

  useEffect(() => {
    if (!enabled || !cacheOwner || hydratedOwner !== cacheOwner) return;
    writeCachedElectricityAccounts(cacheOwner, accounts);
  }, [accounts, enabled, cacheOwner, hydratedOwner]);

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
    health: DEFAULT_HEALTH,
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