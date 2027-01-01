import {
  BarChart3,
  Droplets,
  Flame,
  History,
  LayoutGrid,
  Settings,
  User,
  Wifi,
  Zap,
} from "lucide-react";

export const VALID_NAVS = new Set([
  "dashboard",
  "electricity",
  "lpg",
  "water",
  "broadband",
  "profile",
  "history",
  "analytics",
  "settings",
]);

export const AUTH_REQUIRED_NAVS = new Set([
  "profile",
  "history",
  "analytics",
  "settings",
  "electricity",
  "lpg",
  "water",
  "broadband",
]);

export const LOW_BALANCE_THRESHOLD = 100;
export const ELECTRICITY_CACHE_PREFIX = "utilitysync_electricity_accounts:";
export const DEFAULT_HEALTH = { status: "ok", mongo: "UP" };

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid, section: "main" },
  {
    id: "electricity",
    label: "Electricity",
    icon: Zap,
    section: "util",
    badge: true,
  },
  { id: "lpg", label: "LPG Gas", icon: Flame, section: "util" },
  { id: "water", label: "Water", icon: Droplets, section: "util" },
  { id: "broadband", label: "Broadband", icon: Wifi, section: "util" },
  { id: "profile", label: "Profile & Bills", icon: User, section: "user" },
  { id: "history", label: "History", icon: History, section: "user" },
  { id: "analytics", label: "Analytics", icon: BarChart3, section: "user" },
  { id: "settings", label: "Settings", icon: Settings, section: "user" },
];

export const OTHER_UTILITIES_ITEMS = [
  { key: "lpg", label: "LPG Gas", icon: Flame },
  { key: "water", label: "Water", icon: Droplets },
  { key: "broadband", label: "Broadband", icon: Wifi },
];

export const UTILITY_TYPE_OPTIONS = [
  { value: "electricity", label: "Electricity (SBPDCL)" },
  { value: "lpg", label: "LPG Gas (Coming Soon)" },
  { value: "water", label: "Water (Coming Soon)" },
  { value: "broadband", label: "Broadband (Coming Soon)" },
];

export const AUTH_ERROR_MESSAGES = {
  google_failed: "Google sign-in could not be completed. Please try again.",
  google_invalid_state: "Google sign-in session expired. Please retry.",
  google_missing_id_token: "Google did not return a verified identity token.",
  google_not_configured: "Google OAuth is not configured on the server.",
};
