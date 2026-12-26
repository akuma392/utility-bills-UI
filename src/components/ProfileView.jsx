import { useEffect, useState } from "react";
import { authApi, profileApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import MonthlySpendingChart from "./MonthlySpendingChart";

async function compressAvatarFile(file, maxSize = 256, quality = 0.82) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL("image/jpeg", quality);
}

export default function ProfileView() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [monthlyBills, setMonthlyBills] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    profileApi
      .getProfile()
      .then((res) => {
        setName(res.profile?.name || "");
        setAvatarUrl(res.profile?.avatarUrl || "");
        setMonthlyBills(res.monthlyBills || []);
      })
      .catch(() => {});
  }, []);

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
      if (setUser && res.user) setUser(res.user);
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
              src={avatarUrl || "https://via.placeholder.com/72?text=User"}
              alt={name || "Profile"}
              className="h-16 w-16 rounded-full border border-cyan-500/40 object-cover"
            />
            <label className="cursor-pointer rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
              Upload Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs text-slate-500">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white/85 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/85"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-500">
              Avatar URL or Data URL
            </label>
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://... or data:image/jpeg;base64,..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white/85 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900/85"
            />
          </div>

          <div className="flex items-center gap-3 md:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 dark:bg-cyan-500 dark:text-slate-950"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
            {message && (
              <span className="text-xs text-emerald-600 dark:text-emerald-400">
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
            <tr className="border-b border-slate-300/70 dark:border-slate-700">
              <th className="py-2">Month</th>
              <th className="py-2">Electricity</th>
              <th className="py-2">LPG</th>
              <th className="py-2">Water</th>
              <th className="py-2">Broadband</th>
              <th className="py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {monthlyBills.map((row) => (
              <tr
                key={row.month}
                className="border-b border-slate-200/50 dark:border-slate-800"
              >
                <td className="py-2 font-mono">{row.month}</td>
                <td className="py-2">
                  ₹{Number(row.electricity || 0).toLocaleString("en-IN")}
                </td>
                <td className="py-2">
                  ₹{Number(row.lpg || 0).toLocaleString("en-IN")}
                </td>
                <td className="py-2">
                  ₹{Number(row.water || 0).toLocaleString("en-IN")}
                </td>
                <td className="py-2">
                  ₹{Number(row.broadband || 0).toLocaleString("en-IN")}
                </td>
                <td className="py-2 font-bold">
                  ₹{Number(row.total || 0).toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
