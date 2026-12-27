import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "../context/ThemeContext";

export default function MonthlySpendingChart({ series = [] }) {
  const { isDark } = useTheme();

  const rows = series.map((r) => ({
    month: r.month,
    electricity: Number(r.electricity || 0),
    total: Number(r.total ?? r.electricity ?? 0),
  }));

  const elecColor = isDark ? "#22d3ee" : "#4f46e5";
  const totalColor = "#10b981";
  const labelColor = isDark ? "#cbd5e1" : "#475569";

  return (
    <section className="glass-card rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">
            Monthly Spending Chart (Last 6 Months)
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: elecColor }}
              />
              {isDark
                ? "Electricity (Cyan #22D3EE)"
                : "Electricity (Indigo #4F46E5)"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: totalColor }}
              />
              Total Spending (Emerald #10B981)
            </span>
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-700">
          No monthly recharge records yet.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={rows}
              margin={{ top: 22, right: 16, left: 4, bottom: 4 }}
              barCategoryGap="32%"
              barGap={6}
            >
              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                stroke={
                  isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.08)"
                }
              />
              <XAxis
                dataKey="month"
                axisLine={{ stroke: isDark ? "#334155" : "#cbd5e1" }}
                tickLine={false}
                stroke={isDark ? "#94a3b8" : "#64748b"}
                fontSize={12}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                stroke={isDark ? "#94a3b8" : "#64748b"}
                fontSize={12}
                width={64}
                tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
              />
              <Tooltip
                cursor={{
                  fill: isDark
                    ? "rgba(34,211,238,0.07)"
                    : "rgba(79,70,229,0.06)",
                }}
                contentStyle={{
                  backgroundColor: isDark ? "#0d172a" : "#ffffff",
                  borderColor: isDark ? "rgba(34,211,238,0.35)" : "#e2e8f0",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                formatter={(val) => [
                  `₹${Number(val).toLocaleString("en-IN")}`,
                  "Amount",
                ]}
              />
              <Bar
                dataKey="electricity"
                name="Electricity"
                fill={elecColor}
                radius={[6, 6, 0, 0]}
                barSize={24}
                maxBarSize={28}
              >
                <LabelList
                  dataKey="electricity"
                  position="top"
                  fill={labelColor}
                  fontSize={11}
                  formatter={(v) =>
                    `₹${Number(v || 0).toLocaleString("en-IN")}`
                  }
                />
              </Bar>
              <Bar
                dataKey="total"
                name="Total Spending"
                fill={totalColor}
                radius={[6, 6, 0, 0]}
                barSize={24}
                maxBarSize={28}
              >
                <LabelList
                  dataKey="total"
                  position="top"
                  fill={labelColor}
                  fontSize={11}
                  formatter={(v) =>
                    `₹${Number(v || 0).toLocaleString("en-IN")}`
                  }
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
