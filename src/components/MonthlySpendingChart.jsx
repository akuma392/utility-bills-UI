import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function MonthlySpendingChart({ series = [] }) {
  const rows = series.map((r) => ({
    month: r.month,
    electricity: Number(r.electricity || 0),
    total: Number(r.total ?? r.electricity ?? 0),
  }));

  return (
    <section className="glass-card rounded-2xl p-5">
      <h3 className="mb-3 text-base font-bold">
        Monthly Spending Chart (Last 6 Months)
      </h3>
      {rows.length === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700">
          No monthly recharge records yet.
        </div>
      ) : (
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(148,163,184,0.2)"
              />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                formatter={(val) => [
                  `₹${Number(val).toLocaleString("en-IN")}`,
                  "Amount",
                ]}
              />
              <Bar
                dataKey="electricity"
                name="Electricity"
                fill="#06b6d4"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="total"
                name="Total"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
