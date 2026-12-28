import { useState } from "react";
import { Check, Copy, RefreshCw, Trash2 } from "lucide-react";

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
  const lastRechargeAmt = d.lastRecharge?.amount ?? null;
  const lastRechargeDate = d.lastRecharge?.collectionDate || "";
  const lastRechargeMode =
    d.lastRecharge?.paymentMode || d.lastRecharge?.mode || "Online";
  const isConnected = d.connectionStatus?.toLowerCase() === "connected";
  const formatDateTime = (value) => {
    if (!value) return "";

    const isoMatch = String(value).match(
      /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/,
    );
    if (isoMatch) {
      return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]} ${isoMatch[4]}:${isoMatch[5]}`;
    }

    const readableMatch = String(value).match(
      /^(\d{2})\/(\d{2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?/i,
    );
    if (readableMatch) {
      let hour = Number(readableMatch[4]);
      if (readableMatch[6]?.toLowerCase() === "pm" && hour < 12) hour += 12;
      if (readableMatch[6]?.toLowerCase() === "am" && hour === 12) hour = 0;
      return `${readableMatch[1]}/${readableMatch[2]}/${readableMatch[3]} ${String(hour).padStart(2, "0")}:${readableMatch[5]}`;
    }

    return String(value).replace(/:\d{2}(?:\.\d+)?(?:\s+[AP]M)?(?:\s+\w+)?$/i, "");
  };

  const lastRechargeLabel = lastRechargeDate
    ? formatDateTime(lastRechargeDate)
    : "";
  const refreshedLabel = formatDateTime(account?.fetchedAtReadable)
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
    <article className="glass-card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition dark:border-cyan-400/25 dark:bg-slate-950/90">
      <div>
        {/* Top badges & connection status */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:border-cyan-400/35 dark:bg-cyan-500/10 dark:text-cyan-300">
              Electricity
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {d.discomName || "South Bihar Power Distribution Company Ltd"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {account?.label && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium capitalize text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                {account.label}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${
                isConnected
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                  : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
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
            <div className="mt-0.5 text-sm font-bold uppercase tracking-wide text-slate-900 dark:text-white">
              {d.consumerName || account.label || "SBPDCL Meter"}
            </div>
          </div>

          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Consumer Number (CA)
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
              <span>{account.accountNumber}</span>
              <button
                type="button"
                onClick={handleCopyCa}
                title="Copy CA number"
                aria-label="Copy CA number"
                className="cursor-pointer rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Sub-Div
              </div>
              <div className="mt-0.5 text-sm font-bold uppercase text-slate-900 dark:text-white">
                {d.subDivisionName}
              </div>
            </div>
          )}
        </div>

        {/* Billing Cycle & Due Date */}
        <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-[11px] sm:grid-cols-2 dark:border-slate-800/80">
          <div>
            <div className="text-slate-500 dark:text-slate-400">
              Billing Month
            </div>
            <div className="mt-0.5 text-slate-700 dark:text-slate-200">
              Bill:{" "}
              <strong className="font-bold text-indigo-700 dark:text-cyan-300">
                {d.billMonth || "Dec 2026"}
              </strong>
              {d.billIssueDate && (
                <span className="ml-1 text-slate-500 dark:text-slate-400">
                  (Issued {d.billIssueDate})
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="text-slate-500 dark:text-slate-400">Due Date</div>
            <div className="mt-0.5 text-slate-700 dark:text-slate-200">
              Due:{" "}
              <strong className="font-bold text-slate-900 dark:text-white">
                {d.billDueDate || d.dueDate || "N/A"}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Balance, Recharge Chips & Actions */}
      <div className="mt-3.5 border-t border-slate-200 pt-3 dark:border-slate-800">
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between sm:gap-3">
          <div>
              <div className="font-mono text-2xl font-bold tracking-tight text-indigo-600 dark:text-cyan-300">
                ₹
                {balance.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Available Balance
              </div>
          </div>

          {lastRechargeAmt !== null && (
            <div className="max-w-full break-words rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[9px] leading-tight text-slate-700 whitespace-normal sm:max-w-none sm:whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <span>Last Recharge: </span>
              <strong className="font-mono">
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

        <div className="mt-2.5 flex flex-col items-start gap-2 border-t border-slate-100 pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 dark:border-slate-800/80">
          <span className="whitespace-normal text-[9px] text-slate-500 sm:whitespace-nowrap dark:text-slate-400">
              Last sync: {refreshedLabel}
            </span>
          <div className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto sm:flex-nowrap sm:justify-end">
            <button
              type="button"
              disabled={isRefreshing}
              onClick={() => onRefresh(account.accountId)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? "Refreshing..." : "Refresh Latest Data"}
            </button>
            <button
              type="button"
              onClick={() => onOpenHistory(account)}
              className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              View History
            </button>
            <button
              type="button"
              onClick={() => onOpenHistory(account)}
              className="cursor-pointer rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-indigo-700 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
            >
              Pay Bill
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => {
                if (typeof onDelete === "function") onDelete(account);
              }}
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-500/35 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-500/10"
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
