const formatINR = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function SummaryStrip({ summary }) {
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
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="glass-card rounded-xl px-3.5 py-2.5">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {c.label}
          </div>
          <div className="mt-0.5 text-sm font-bold">{c.value}</div>
        </div>
      ))}
    </div>
  );
}
