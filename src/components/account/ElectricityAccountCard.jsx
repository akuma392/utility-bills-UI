import { RefreshCw } from "lucide-react";
import { getSparklinePath } from "../../util/utils";

function BalanceSparkline({ seed = 1 }) {
  const path = getSparklinePath(seed);
  return (
    <svg viewBox="0 0 100 32" className="h-7 w-24 text-indigo-400/80 dark:text-cyan-400/80" fill="none">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ElectricityAccountCard({
  account,
  isRefreshing,
  onRefresh,
  onOpenHistory,
}) {
  const d = account?.data || {};
  const balance = Number(d.availableBalance ?? d.balance ?? 0);
  const lastRechargeAmt = d.lastRecharge?.amount ?? null;
  const lastRechargeDate = d.lastRecharge?.date || "";
  const lastRechargeMode = d.lastRecharge?.mode || "Online";

  return (
    <article className="glass-card flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-5 transition dark:border-cyan-400/25 dark:bg-slate-950/90">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:border-cyan-400/35 dark:bg-cyan-500/10 dark:text-cyan-300">
            Electricity
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            Active
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            {account?.cacheStatus || "Fresh Cache"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Consumer Name</div>
            <div className="mt-0.5 font-bold uppercase tracking-wide text-slate-900 dark:text-white">
              {d.consumerName || account.label || "SBPDCL Meter"}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">CA</div>
            <div className="mt-0.5 font-mono font-bold text-slate-900 dark:text-white">
              {account.accountNumber}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            Bill:{" "}
            <strong className="text-slate-700 dark:text-slate-200">
              {d.billMonth || "Dec 2026"}
            </strong>
          </span>
          <span>
            Due:{" "}
            <strong className="text-slate-700 dark:text-slate-200">{d.dueDate || "N/A"}</strong>
          </span>
          {d.subDivision && (
            <span>
              Sub-Div:{" "}
              <strong className="text-slate-700 dark:text-slate-200">{d.subDivision}</strong>
            </span>
          )}
        </div>

        {lastRechargeAmt !== null && (
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Last Recharge:{" "}
            <span className="font-mono text-slate-700 dark:text-slate-200">
              ₹{Number(lastRechargeAmt).toLocaleString("en-IN")}
            </span>
            {lastRechargeDate ? ` on ${lastRechargeDate}` : ""} (
            {lastRechargeMode})
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <div>
          <div className="font-mono text-2xl font-bold text-indigo-600 dark:text-cyan-300">
            ₹
            {balance.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Available Balance</div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden sm:block">
            <BalanceSparkline
              seed={String(account.accountNumber || "").length}
            />
          </div>
          <button
            type="button"
            disabled={isRefreshing}
            onClick={() => onRefresh(account.accountId)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            Refresh Now
          </button>
          <button
            type="button"
            onClick={() => onOpenHistory(account)}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            View History
          </button>
          <button
            type="button"
            onClick={() => onOpenHistory(account)}
            className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
          >
            Pay Bill
          </button>
        </div>
      </div>
    </article>
  );
}
