import { RefreshCw } from "lucide-react";

const formatINR = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function SummaryStrip({ summary, syncingAll, onSyncAll }) {
  const cards = [
    { label: "Total Outstanding", value: formatINR(summary.totalOutstanding) },
    { label: "Prepaid Balance", value: formatINR(summary.totalPrepaidBalance) },
    { label: "Last Recharge", value: formatINR(summary.lastRechargeAmount) },
    {
      label: "Active Services",
      value: `${summary.activeCount} ${summary.providerLabel}`,
    },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="grid flex-1 grid-cols-2 gap-2.5 sm:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="glass-card rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {c.label}
            </div>
            <div className="mt-0.5 text-sm font-bold">{c.value}</div>
          </div>
        ))}
      </div>

      <button
        onClick={onSyncAll}
        disabled={syncingAll}
        className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-500/20 disabled:opacity-60 dark:border-cyan-400/40 dark:bg-cyan-500/15 dark:text-cyan-300"
      >
        <RefreshCw className={`h-4 w-4 ${syncingAll ? "animate-spin" : ""}`} />
        <span>{syncingAll ? "Syncing..." : "Sync All"}</span>
      </button>
    </div>
  );
}
