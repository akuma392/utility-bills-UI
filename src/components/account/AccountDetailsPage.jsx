import { useEffect, useMemo, useState } from "react";
import { utilitiesApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { formatDisplayDateTime, formatINR } from "../../util/utils";
import { Link } from "react-router-dom";

function DetailSection({
  title,
  children,
  className = "",
  compact = false,
}) {
  const padding = compact ? "p-3 sm:p-4" : "p-4 sm:p-5";
  const headingSize = compact ? "text-xs" : "text-sm";
  const contentSpacing = compact
    ? "mt-2 space-y-1 text-xs"
    : "mt-3 space-y-2 text-sm";

  return (
    <section className={`glass-card rounded-2xl ${padding} ${className}`}>
      <h2 className={`${headingSize} font-bold`}>{title}</h2>
      <div className={contentSpacing}>{children}</div>
    </section>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-slate-100 pb-1 last:border-0 last:pb-0 dark:border-slate-800">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="break-all text-right font-medium">{value || "—"}</span>
    </div>
  );
}

export default function AccountDetailsPage({
  accountId,
  account,
  accountMetadataLoading,
  accountMetadataError,
}) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const data = account?.data || {};

  useEffect(() => {
    if (authLoading || !isAuthenticated) return undefined;

    let active = true;
    setLoading(true);
    setError("");
    setDetails(null);

    utilitiesApi
      .getAccountDetails(accountId)
      .then((accountDetails) => {
        if (!active) return;
        setDetails(accountDetails);
      })
      .catch((detailsError) => {
        if (active) {
          setError(
            detailsError.message || "Failed to load account history.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accountId, authLoading, isAuthenticated]);

  const historyRows = useMemo(
    () =>
      (Array.isArray(details?.history) ? details.history : []).flatMap(
        (day, dayIndex) =>
          (Array.isArray(day.readings) ? day.readings : []).map(
            (reading, readingIndex) => ({
              key: `${day.date || dayIndex}-${reading.time || readingIndex}`,
              date: day.date || "—",
              amount: reading.amount,
              time: reading.time,
            }),
          ),
      ),
    [details],
  );

  if (authLoading || loading) {
    return (
      <main
        aria-busy="true"
        className="flex-1 px-4 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
      >
        Loading account details...
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="text-xl font-bold">Sign in to view account details</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Return to the homepage and sign in to access this account's history.
        </p>
        <Link className="text-sm font-semibold text-indigo-600 underline dark:text-teal-300" to="/">
          Go to homepage
        </Link>
      </main>
    );
  }

  const consumerName = details?.consumerName || data.consumerName || "Electricity account";
  const accountNumber = details?.accountNumber || account?.accountNumber || "—";
  const availableBalance =
    details?.availableBalance ?? data.availableBalance ?? data.balance;
  const recharge = data.lastRecharge;
  const fetchedAt = formatDisplayDateTime(
    account?.fetchedAtReadable || account?.fetchedAt,
  );
  const expiresAt = formatDisplayDateTime(
    account?.cacheExpiresAtReadable || account?.cacheExpiresAt,
  );
  const metadataError =
    accountMetadataError ||
    (!accountMetadataLoading && !account
      ? "Cached metadata for this account is unavailable."
      : "");

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <Link
        to="/"
        className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        ← Back to dashboard
      </Link>

      <header className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Electricity account
          </p>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
            <h1 className="min-w-0 break-words text-base font-bold sm:text-xl">
              {consumerName}
            </h1>
            <p className="whitespace-nowrap font-mono text-xs text-slate-600 dark:text-slate-300">
              CA {accountNumber}
            </p>
          </div>
        </div>
      </header>

      {error ? (
        <section
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-200"
        >
          Could not load account details: {error}
        </section>
      ) : (
        <>
          {metadataError && (
            <section
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200"
            >
              {metadataError} History and available account details are still
              shown where available.
            </section>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <DetailSection title="Latest Recharge" compact>
              <DetailRow
                label="Amount"
                value={
                  recharge?.amount == null ? "—" : formatINR(recharge.amount)
                }
              />
              <DetailRow
                label="Date"
                value={
                  formatDisplayDateTime(recharge?.collectionDate) ||
                  recharge?.collectionDate
                }
              />
              <DetailRow label="Payment mode" value={recharge?.paymentMode} />
              <DetailRow label="Transaction ID" value={recharge?.transactionId} />
              <DetailRow label="Receipt number" value={recharge?.receiptNo} />
            </DetailSection>

            <DetailSection title="Billing Details" compact>
              <DetailRow label="Billing month" value={data.billMonth} />
              <DetailRow label="Bill issue date" value={data.billIssueDate} />
              <DetailRow
                label="Due date"
                value={data.billDueDate || data.dueDate}
              />
            </DetailSection>

            <DetailSection title="Cache Metadata" compact>
              <DetailRow label="Source" value={account?.source} />
              <DetailRow label="Status" value={account?.status} />
              <DetailRow label="Fetched" value={fetchedAt || "—"} />
              <DetailRow label="Expires" value={expiresAt || "—"} />
              <DetailRow
                label="Data freshness"
                value={account?.isStale ? "Stale" : account ? "Current" : "—"}
              />
            </DetailSection>

            <DetailSection title="Account Details" compact>
              <DetailRow
                label="Available balance"
                value={
                  availableBalance == null ? "—" : formatINR(availableBalance)
                }
              />
              <DetailRow
                label={
                  <>
                    <span className="sm:hidden">Provider</span>
                    <span className="hidden sm:inline">DISCOM</span>
                  </>
                }
                value={
                  <>
                    <span className="sm:hidden">
                      {account?.provider || "—"}
                    </span>
                    <span className="hidden sm:inline">
                      {data.discomName || "—"}
                    </span>
                  </>
                }
              />
              <DetailRow label="Connection status" value={data.connectionStatus} />
              <DetailRow label="Division" value={data.divisionName} />
              <DetailRow label="Sub-division" value={data.subDivisionName} />
            </DetailSection>
          </div>

          <DetailSection title="Balance History">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Daily balance readings for the latest 30 days.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                    <th className="px-3 py-2 font-semibold">Date</th>
                    <th className="px-3 py-2 font-semibold">Amount</th>
                    <th className="px-3 py-2 font-semibold">Recorded at</th>
                  </tr>
                </thead>
                <tbody>
                  {historyRows.length ? (
                    historyRows.map((row) => {
                      const recordedAt =
                        formatDisplayDateTime(row.time) || "—";
                      const [recordedDate, recordedTime] =
                        recordedAt.split(" ");

                      return (
                        <tr
                          key={row.key}
                          className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                        >
                          <td className="whitespace-nowrap px-3 py-2">
                            {row.date}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold">
                            {row.amount == null ? "—" : formatINR(row.amount)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-slate-500 dark:text-slate-400">
                            <span className="sm:hidden">
                              {recordedDate}
                              {recordedTime && (
                                <>
                                  <br />
                                  {recordedTime}
                                </>
                              )}
                            </span>
                            <span className="hidden sm:inline">
                              {recordedAt}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-3 py-5 text-center text-slate-500 dark:text-slate-400"
                      >
                        No balance history is available.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </DetailSection>
        </>
      )}
    </main>
  );
}
