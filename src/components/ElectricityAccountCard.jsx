import { History, RefreshCw, Zap } from "lucide-react";

const formatINR = (v) =>
  v === null || v === undefined
    ? "—"
    : `₹${Number(v).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

export default function ElectricityAccountCard({
  account,
  isRefreshing,
  onRefresh,
  onOpenHistory,
}) {
  const data = account.data || {};
  const recharge = data.lastRecharge;

  return (
    <div className="glass-card rounded-2xl p-5 transition hover:border-cyan-500/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/15 px-2 py-0.5 text-[11px] text-cyan-700 dark:text-cyan-300">
            <Zap className="h-3 w-3" />
            ELECTRICITY
          </span>
          <span>
            {data.discomName ||
              `${account.provider.toUpperCase()} (South Bihar Power)`}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            {data.connectionStatus || "Active"}
          </span>
          <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-[11px] dark:border-slate-700">
            {account.status === "fresh" ? "Fresh Cache" : account.status}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <div className="text-base font-bold">
            {data.consumerName || account.label || "Consumer Account"}
          </div>
          <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
            CA: {account.accountNumber}
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatINR(data.availableBalance)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Available Balance
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-200/80 py-3 text-xs sm:grid-cols-4 dark:border-slate-800">
        <div>
          <div className="text-slate-400">Bill</div>
          <div className="mt-0.5 font-semibold">{data.billMonth || "N/A"}</div>
        </div>
        <div>
          <div className="text-slate-400">Due</div>
          <div className="mt-0.5 font-semibold">
            {data.billDueDate || "N/A"}
          </div>
        </div>
        <div>
          <div className="text-slate-400">Div</div>
          <div className="mt-0.5 truncate font-semibold">
            {data.divisionName || "—"}
          </div>
        </div>
        <div>
          <div className="text-slate-400">Sub-Div</div>
          <div className="mt-0.5 truncate font-semibold">
            {data.subDivisionName || "—"}
          </div>
        </div>
      </div>

      <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Last Recharge:{" "}
        </span>
        {recharge?.amount
          ? `₹${Number(recharge.amount).toLocaleString("en-IN")} on ${recharge.collectionDate} (${recharge.paymentMode || "Online"})`
          : "No recharge payload yet"}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => onRefresh(account.accountId)}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span>{isRefreshing ? "Refreshing..." : "Refresh Now"}</span>
        </button>
        <button
          onClick={() => onOpenHistory(account)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <History className="h-3.5 w-3.5" />
          <span>View History</span>
        </button>
      </div>
    </div>
  );
}
