import { X } from "lucide-react";
import { formatDisplayDateTime, formatINR } from "../util/utils";

export default function HistoryDrawer({ account, onClose }) {
  if (!account) return null;
  const d = account.data || {};
  const r = d.lastRecharge;
  const availableBalance = d.availableBalance ?? d.balance;
  const fetchedAt = formatDisplayDateTime(
    account.fetchedAtReadable || account.fetchedAt,
  );
  const expiresAt = formatDisplayDateTime(
    account.cacheExpiresAtReadable || account.cacheExpiresAt,
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55">
      <div className="glass-card flex h-full w-full max-w-md flex-col justify-between rounded-none border-y-0 border-r-0 p-6">
        <div className="space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold">
                CA {account.accountNumber}
              </h3>
              <p className="text-xs text-slate-500">
                {d.consumerName || "SBPDCL Account"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 text-xs dark:border-slate-800">
            <div className="font-semibold">Account Details</div>
            <div className="mt-2 space-y-1 text-slate-500 dark:text-slate-400">
              <div>
                Available balance:{" "}
                {availableBalance == null ? "—" : formatINR(availableBalance)}
              </div>
              <div>Division: {d.divisionName || "—"}</div>
              <div>DISCOM: {d.discomName || "—"}</div>
              <div>Sub-division: {d.subDivisionName || "—"}</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 text-xs dark:border-slate-800">
            <div className="font-semibold">Cache Metadata</div>
            <div className="mt-2 space-y-1 text-slate-500 dark:text-slate-400">
              <div>Source: {account.source}</div>
              <div>Fetched: {fetchedAt || "Pending"}</div>
              <div>Expires: {expiresAt || "—"}</div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 text-xs dark:border-slate-800">
            <div className="font-semibold">Billing Details</div>
            <div className="mt-2 space-y-1 text-slate-500 dark:text-slate-400">
              <div>Billing month: {d.billMonth || "—"}</div>
              <div>Bill issue date: {d.billIssueDate || "—"}</div>
              <div>Due date: {d.billDueDate || d.dueDate || "—"}</div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs">
            <div className="font-semibold text-emerald-700 dark:text-emerald-300">
              Latest Recharge
            </div>
            {r ? (
              <div className="mt-2 space-y-1">
                <div>
                  Amount: ₹{Number(r.amount || 0).toLocaleString("en-IN")}
                </div>
                <div>Date: {r.collectionDate}</div>
                <div>Mode: {r.paymentMode}</div>
                <div className="break-all font-mono text-[11px]">
                  Txn: {r.transactionId}
                </div>
                <div className="break-all font-mono text-[11px]">
                  Receipt: {r.receiptNo}
                </div>
              </div>
            ) : (
              <div className="mt-2 text-slate-500">
                No recharge record available.
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full rounded-xl border border-slate-300 py-2 text-xs font-semibold dark:border-slate-700"
        >
          Close
        </button>
      </div>
    </div>
  );
}
