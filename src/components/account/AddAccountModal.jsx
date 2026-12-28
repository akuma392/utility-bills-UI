import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { UTILITY_TYPE_OPTIONS } from "../../util/constant";

export default function AddAccountModal({
  open,
  defaultType = "electricity",
  onClose,
  onSubmit,
}) {
  const [utilityType, setUtilityType] = useState(defaultType);
  const [provider, setProvider] = useState("sbpdcl");
  const [accountNumber, setAccountNumber] = useState("");
  const [label, setLabel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const resetForm = () => {
    setUtilityType(defaultType);
    setProvider("sbpdcl");
    setAccountNumber("");
    setLabel("");
    setSubmitting(false);
    setError(null);
  };

  useEffect(() => {
    if (!open) resetForm();
    else setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultType, open]);

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!open) return null;

  const supported = utilityType === "electricity";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supported) return;
    setError(null);
    setSubmitting(true);
    const payload = {
      utilityType,
      provider,
      accountNumber: accountNumber.trim(),
      label: label.trim() || undefined,
    };

    Promise.resolve(
      onSubmit(payload),
    ).finally(resetForm);

    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="glass-card w-full max-w-md rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold">Add Utility Account</h3>
          <button
            onClick={handleClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <select
            value={utilityType}
            onChange={(e) => setUtilityType(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white/85 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/85"
          >
            {UTILITY_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <input
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            disabled={!supported}
            className="w-full rounded-xl border border-slate-300 bg-white/85 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/85"
          />

          <input
            required
            pattern="\d{6,20}"
            placeholder="CA / Customer Number (e.g. 2161004595)"
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            disabled={!supported}
            className="w-full rounded-xl border border-slate-300 bg-white/85 px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900/85"
          />

          <input
            placeholder="Label (optional)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white/85 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/85"
          />

          {!supported && (
            <div className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-600 dark:text-amber-300">
              {utilityType.toUpperCase()} provider integration is coming soon.
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs text-rose-500">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !supported}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 dark:bg-cyan-500 dark:text-slate-950"
            >
              {submitting ? "Saving..." : "Save & Sync"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
