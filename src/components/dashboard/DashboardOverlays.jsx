import AddAccountModal from "../account/AddAccountModal";
import AuthModal from "../auth/AuthModal";
import HistoryDrawer from "../HistoryDrawer";

export default function DashboardOverlays({
  authModal,
  setAuthModal,
  addModalOpen,
  addModalType,
  setAddModalOpen,
  handleAddAccount,
  accountAddStatus,
  setAccountAddStatus,
  handleAddClick,
  deleteCandidate,
  setDeleteCandidate,
  handleConfirmDelete,
  accountDeletedToast,
  historyAccount,
  setHistoryAccount,
}) {
  return (
    <>
      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((s) => ({ ...s, open: false }))}
      />

      <AddAccountModal
        open={addModalOpen}
        defaultType={addModalType}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleAddAccount}
      />

      {accountAddStatus?.type === "invalid" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="invalid-account-title"
            className="glass-card w-full max-w-sm rounded-2xl border border-rose-500/30 p-5 shadow-2xl"
          >
            <h3
              id="invalid-account-title"
              className="text-base font-bold text-rose-600 dark:text-rose-400"
            >
              Invalid Account Number
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {accountAddStatus.message}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAccountAddStatus(null)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountAddStatus(null);
                  handleAddClick("electricity");
                }}
                className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white dark:bg-cyan-400 dark:text-slate-950"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteCandidate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="glass-card w-full max-w-sm rounded-2xl border border-rose-500/30 p-5 shadow-2xl"
          >
            <h3
              id="delete-account-title"
              className="text-base font-bold text-slate-900 dark:text-white"
            >
              Delete Electricity Account?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              CA {deleteCandidate.accountNumber} will be permanently removed.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteCandidate(null)}
                className="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {accountDeletedToast && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 z-[70] -translate-x-1/2 rounded-xl border border-emerald-500/30 bg-slate-950 px-4 py-3 text-xs font-semibold text-emerald-300 shadow-2xl"
        >
          {accountDeletedToast}
        </div>
      )}

      <HistoryDrawer
        account={historyAccount}
        onClose={() => setHistoryAccount(null)}
      />
    </>
  );
}
