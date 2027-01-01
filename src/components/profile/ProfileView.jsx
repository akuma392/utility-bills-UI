import { useEffect, useMemo, useState } from "react";
import { authApi, profileApi } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import MonthlySpendingChart from "./MonthlySpendingChart";
import {
  compressAvatarFile,
  formatINR,
  formatRechargeDate,
  getRechargeTimestamp,
  getUserAvatarUrl,
  normalizeAuthUser,
} from "../../util/utils";

export default function ProfileView() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [avatarUrl, setAvatarUrl] = useState(
    normalizeAuthUser(user)?.avatarUrl || "",
  );
  const [monthlyBills, setMonthlyBills] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const recentAccounts = useMemo(
    () =>
      [...accounts].sort(
        (a, b) =>
          getRechargeTimestamp(b.lastRechargeDate) -
          getRechargeTimestamp(a.lastRechargeDate),
      ),
    [accounts],
  );

  useEffect(() => {
    setName(user?.name || "");
    setAvatarUrl(normalizeAuthUser(user)?.avatarUrl || "");
  }, [user]);

  useEffect(() => {
    profileApi
      .getProfile()
      .then((res) => {
        setName(res.profile?.name || "");
        setAvatarUrl(
          getUserAvatarUrl(res.profile) ||
            getUserAvatarUrl(res.user) ||
            getUserAvatarUrl(user) ||
            ""
        );
        const bills =
          res.monthlyBill ??
          res.monthlyBills ??
          res.profile?.monthlySpending ??
          [];
        setMonthlyBills(Array.isArray(bills) ? bills : []);
        setAccounts(Array.isArray(res.accounts) ? res.accounts : []);
      })
      .catch(() => {
        setMonthlyBills(user?.monthlySpending || []);
        setAccounts([]);
      });
  }, [user]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarFile(file);
      setAvatarUrl(compressed);
      setMessage(
        "Image compressed (~256px JPEG). Click Save Profile to persist.",
      );
    } catch {
      setMessage("Could not process image file.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const res = await authApi.updateProfile({ name, avatarUrl });
      if (setUser && res.user) setUser(normalizeAuthUser(res.user));
      setMessage("Profile updated in MongoDB.");
    } catch (err) {
      setMessage(err.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-bold">Profile Settings</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Signed in as {user?.email} ({user?.authProvider || "local"})
        </p>

        <form
          onSubmit={handleSave}
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          <div className="flex items-center gap-4">
            <img
              src={
                avatarUrl ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=4f46e5&color=fff`
              }
              alt={name || "Profile"}
              referrerPolicy="no-referrer"
              onError={(event) => {
                if (avatarUrl) {
                  setAvatarUrl("");
                  event.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=4f46e5&color=fff`;
                }
              }}
              className="h-16 w-16 rounded-full border border-indigo-300 object-cover dark:border-cyan-400/40"
            />
            <div className="space-y-1.5">
              <label className="block cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFile}
                  className="hidden"
                />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl("")}
                  className="cursor-pointer text-[11px] text-rose-600 hover:underline dark:text-rose-400"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Display Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/85 dark:text-white dark:focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Avatar URL or Data URL
            </label>
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://... or data:image/jpeg;base64,..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900/85 dark:text-white dark:focus:border-cyan-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
            {message && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {message}
              </span>
            )}
          </div>
        </form>
      </section>

      <MonthlySpendingChart series={monthlyBills} />

      <section className="glass-card overflow-x-auto rounded-2xl p-6">
        <h3 className="mb-3 text-base font-bold">Monthly Bills Ledger</h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="py-2">Account</th>
              <th className="py-2">Account Number</th>
              <th className="py-2">Last Recharge</th>
              <th className="py-2">Recharge Date</th>
            </tr>
          </thead>
          <tbody>
            {recentAccounts.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 text-center text-slate-500">
                  No utility accounts found.
                </td>
              </tr>
            ) : (
              recentAccounts.map((account) => {
                const rechargeDate = formatRechargeDate(
                  account.lastRechargeDate,
                );
                const [date, time] = rechargeDate.split(", ");

                return (
                  <tr
                    key={
                      account.accountId || account._id || account.accountNumber
                    }
                    className="border-b border-slate-200/60 dark:border-slate-800"
                  >
                    <td className="py-2 font-medium">
                      {account.label || "Utility account"}
                    </td>
                    <td className="py-2 font-mono">{account.accountNumber}</td>
                    <td className="py-2 font-semibold">
                      {account.lastRecharge == null
                        ? "—"
                        : formatINR(account.lastRecharge)}
                    </td>
                    <td className="py-2 text-[10px] leading-tight sm:text-xs">
                      <span className="sm:hidden">
                        {date}
                        {time && (
                          <>
                            <br />
                            {time}
                          </>
                        )}
                      </span>
                      <span className="hidden sm:inline">{rechargeDate}</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
