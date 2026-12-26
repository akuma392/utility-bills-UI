import { Droplets, Flame, Plus, Wifi } from "lucide-react";

const ITEMS = [
  { key: "lpg", label: "LPG Gas", icon: Flame },
  { key: "water", label: "Water", icon: Droplets },
  { key: "broadband", label: "Broadband", icon: Wifi },
];

export default function OtherUtilitiesSection({ onAddClick }) {
  return (
    <section className="space-y-2.5">
      <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
        Other Utilities
      </h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {ITEMS.map(({ key, label, icon: Icon }) => (
          <div
            key={key}
            className="glass-card flex items-center justify-between rounded-xl px-4 py-3"
          >
            <div className="flex items-center gap-2 text-sm">
              <Icon className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              <span className="font-semibold">{label}</span>
              <span className="text-xs text-slate-400">· Coming Soon</span>
            </div>
            <button
              onClick={() => onAddClick(key)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Account</span>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
