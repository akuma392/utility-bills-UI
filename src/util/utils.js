import { AUTH_ERROR_MESSAGES, VALID_NAVS } from "./constant";

export const formatINR = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const getRechargeTimestamp = (value) => {
  if (!value) return 0;
  const timestamp = Date.parse(
    typeof value === "string" ? value.replace(" ", "T") : value,
  );
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

export const formatRechargeDate = (value) => {
  if (!value) return "—";
  const timestamp = getRechargeTimestamp(value);
  return timestamp ? new Date(timestamp).toLocaleString("en-IN") : value;
};

export const formatDisplayDateTime = (value) => {
  if (!value) return "";

  const isoMatch = String(value).match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/,
  );
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]} ${isoMatch[4]}:${isoMatch[5]}`;
  }

  const readableMatch = String(value).match(
    /^(\d{2})\/(\d{2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?/i,
  );
  if (readableMatch) {
    let hour = Number(readableMatch[4]);
    if (readableMatch[6]?.toLowerCase() === "pm" && hour < 12) hour += 12;
    if (readableMatch[6]?.toLowerCase() === "am" && hour === 12) hour = 0;
    return `${readableMatch[1]}/${readableMatch[2]}/${readableMatch[3]} ${String(hour).padStart(2, "0")}:${readableMatch[5]}`;
  }

  return String(value).replace(/:\d{2}(?:\.\d+)?(?:\s+[AP]M)?(?:\s+\w+)?$/i, "");
};

export async function compressAvatarFile(file, maxSize = 256, quality = 0.82) {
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

export const normalizeMonthlySeries = (series = []) =>
  series.map((row) => ({
    month: row.month,
    electricity: Number(row.electricity || 0),
    total: Number(row.total ?? row.electricity ?? 0),
  }));

export const getSparklinePath = (seed = 1) =>
  seed % 2 === 0
    ? "M2 18 L18 18 L26 8 L34 26 L42 6 L50 24 L58 14 L74 18 L94 18"
    : "M2 20 L18 14 L30 22 L44 10 L58 19 L74 7 L88 15 L98 12";

export const getBackendOrigin = (url) => new URL(url).origin;

export const getUserAvatarUrl = (user) => {
  if (!user) return "";

  const candidates = [
    user.avatarUrl,
    user.avatarURL,
    user.picture,
    user.profilePicture,
    user.profilePictureUrl,
    user.profileImage,
    user.profileImageUrl,
    user.photoURL,
    user.photoUrl,
    user.imageUrl,
    user.imageURL,
    user.image,
    user.googlePicture,
    user.googlePictureUrl,
    user.googleAvatarUrl,
    user.google?.picture,
    user.google?.photo,
    user.google?.imageUrl,
    user.avatar?.url,
    user.profile?.avatarUrl,
    user.profile?.picture,
    user.photos?.[0]?.value,
  ];

  return candidates.find((value) => typeof value === "string" && value.trim()) || "";
};

export const normalizeAuthUser = (user) =>
  user
    ? {
        ...user,
        avatarUrl: getUserAvatarUrl(user),
      }
    : null;

export function getNavFromPathname(pathname) {
  const normalizedPath = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  if (normalizedPath === "/") return "dashboard";

  const nav = normalizedPath.slice(1);
  return VALID_NAVS.has(nav) ? nav : null;
}

export function getPathForNav(nav) {
  return nav === "dashboard" ? "/" : `/${nav}`;
}

export function getAccountDetailsPath(accountId) {
  return `/accounts/${encodeURIComponent(accountId)}/details`;
}

export function readAuthQueryError() {
  const params = new URLSearchParams(window.location.search);
  const authStatus = params.get("auth");
  if (!authStatus || authStatus === "success") return null;

  return (
    AUTH_ERROR_MESSAGES[authStatus] ||
    "Authentication failed. Please try again."
  );
}
