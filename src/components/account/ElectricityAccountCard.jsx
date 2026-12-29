import { useState } from "react";
import { Check, Copy, RefreshCw, Trash2 } from "lucide-react";
import { LOW_BALANCE_THRESHOLD } from "../../util/constant";
import { formatDisplayDateTime } from "../../util/utils";

export default function ElectricityAccountCard({
  account,
  isRefreshing,
  isDeleting,
  onRefresh,
  onDelete,
  onOpenHistory,
}) {
  const [copiedCa, setCopiedCa] = useState(false);

  const d = account?.data || {};
  const balance = Number(d.availableBalance ?? d.balance ?? 0);
  const isLowBalance = balance < LOW_BALANCE_THRESHOLD;
  const lastRechargeAmt = d.lastRecharge?.amount ?? null;
  const lastRechargeDate = d.lastRecharge?.collectionDate || "";
  const lastRechargeMode =
    d.lastRecharge?.paymentMode || d.lastRecharge?.mode || "Online";
  const isConnected = d.connectionStatus?.toLowerCase() === "connected";
  const lastRechargeLabel = lastRechargeDate
    ? formatDisplayDateTime(lastRechargeDate)
    : "";
  const refreshedLabel = formatDisplayDateTime(account?.fetchedAtReadable)
    || account?.fetchedAtReadable
    || "Not synced yet";

  const handleCopyCa = async () => {
    if (!account?.accountNumber) return;
    try {
      await navigator.clipboard?.writeText(String(account.accountNumber));
      setCopiedCa(true);
      window.setTimeout(() => setCopiedCa(false), 1500);
    } catch {
      setCopiedCa(false);
    }
  };

  return (
    <article
      className={`glass-card flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
        isLowBalance
          ? "low-balance-card"
          : "border-slate-200/90 bg-white dark:border-slate-700 dark:bg-slate-900"
      }`}
    >
      <div>
        {/* Top badges & connection status */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2.5">
          <div className="flex min-w-0 flex-col items-start gap-1">
            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:border-teal-400/25 dark:bg-teal-500/10 dark:text-teal-200">
              Electricity
            </span>
            <span className="min-w-0 break-words rounded-full border border-slate-200 bg-slate-50 px-3 py-0.5 text-left text-xs font-medium tracking-wide text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <span className="sm:hidden">
                {account.provider?.toUpperCase() || "SBPDCL"}
              </span>
              <span className="hidden sm:inline">
                {d.discomName || "South Bihar Power Distribution Company Ltd"}
              </span>
            </span>
          </div>

          <div className="flex flex-col items-end gap-1 sm:ml-auto">
            {account?.label && (
              <span className="max-w-32 truncate rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium capitalize text-amber-800 dark:border-amber-400/20 dark:bg-amber-500/5 dark:text-amber-200">
                {account.label}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${
                isConnected
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/5 dark:text-emerald-300"
                  : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/5 dark:text-rose-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isConnected ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
              {d.connectionStatus || "Disconnected"}
            </span>
          </div>
        </div>

        {/* Consumer Name, CA & Sub-Division */}
        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Consumer Name
            </div>
            <div className="mt-0.5 text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {d.consumerName || account.label || "SBPDCL Meter"}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Consumer Number (CA)
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-300">
              <span>{account.accountNumber}</span>
              <button
                type="button"
                onClick={handleCopyCa}
                title="Copy CA number"
                aria-label="Copy CA number"
                className="cursor-pointer rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
              >
                {copiedCa ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {d.subDivisionName && (
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sub-Div
              </div>
              <div className="mt-0.5 text-sm font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-300">
                {d.subDivisionName}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Balance, Recharge Chips & Actions */}
      <div className="mt-3.5 border-t border-slate-200 pt-3 dark:border-slate-700">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between sm:gap-3">
          <div>
            <div className="flex flex-nowrap items-center gap-2">
              <div className="whitespace-nowrap font-mono text-2xl font-semibold tracking-tight text-indigo-600 dark:text-teal-300">
                ₹
                {balance.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            {isLowBalance && (
              <span className="whitespace-nowrap rounded-full border border-rose-300 bg-rose-100 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-rose-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
                Low Balance
              </span>
            )}
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Available Balance
          </div>
          </div>

          {lastRechargeAmt !== null && (
            <div className="max-w-full break-words rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[9px] leading-tight text-slate-700 whitespace-normal sm:max-w-none sm:whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <span>Last Recharge: </span>
              <strong className="font-mono font-semibold dark:text-emerald-300">
                ₹{Number(lastRechargeAmt).toLocaleString("en-IN")}
              </strong>
              {lastRechargeLabel && (
                <span className="ml-1.5">
                  · <span className="font-mono">{lastRechargeLabel}</span>
                </span>
              )}
              <span className="ml-1.5">· Mode: <strong>{lastRechargeMode}</strong></span>
            </div>
          )}
        </div>

        <div className="mt-2.5 flex flex-col items-start gap-2 border-t border-slate-100 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 dark:border-slate-700">
          <span className="whitespace-normal font-mono text-[9px] text-slate-500 sm:whitespace-nowrap dark:text-slate-400">
              Last sync: {refreshedLabel}
            </span>
          <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:flex-nowrap sm:justify-end">
            <button
              type="button"
              disabled={isRefreshing}
              onClick={() => onRefresh(account.accountId)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
            {isRefreshing ? (
              "Refreshing..."
            ) : (
              <>
                <span className="sm:hidden">Refresh Latest</span>
                <span className="hidden sm:inline">Refresh Latest Data</span>
              </>
            )}
            </button>
            <button
              type="button"
              onClick={() => onOpenHistory(account)}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <span className="sm:hidden">View Details</span>
              <span className="hidden sm:inline">View History</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenHistory(account)}
              className="cursor-pointer rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-indigo-700 dark:bg-teal-700 dark:text-teal-50 dark:hover:bg-teal-600"
            >
              Pay Bill
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => {
                if (typeof onDelete === "function") onDelete(account);
              }}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-500/25 dark:bg-slate-800 dark:text-rose-300 dark:hover:bg-rose-500/10"
              title="Delete account"
              aria-label={`Delete account ${account.accountNumber}`}
            >
              <Trash2 className={`h-3.5 w-3.5 ${isDeleting ? "animate-pulse" : ""}`} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
