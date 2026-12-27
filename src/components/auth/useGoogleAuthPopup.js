import { useEffect, useRef } from "react";
import { GOOGLE_AUTH_URL } from "../../api/client";
import { getBackendOrigin } from "../../util/utils";

const BACKEND_ORIGIN = getBackendOrigin(GOOGLE_AUTH_URL);
const ALLOWED_AUTH_ORIGINS = new Set([
  BACKEND_ORIGIN,
  window.location.origin,
  "http://localhost:3000",
  "https://utility-bills-ui.netlify.app",
]);

export default function useGoogleAuthPopup({
  open,
  applySession,
  onClose,
  setBusy,
  setError,
}) {
  const cleanupRef = useRef(null);

  useEffect(() => {
    if (!open) {
      cleanupRef.current?.();
      setBusy(false);
    }
    return () => cleanupRef.current?.();
  }, [open, setBusy]);

  return () => {
    setError(null);
    setBusy(true);

    cleanupRef.current?.();

    const width = 500;
    const height = 620;
    const left = Math.max(
      0,
      window.screenX + (window.outerWidth - width) / 2,
    );
    const top = Math.max(
      0,
      window.screenY + (window.outerHeight - height) / 2,
    );

    const authUrl = `${GOOGLE_AUTH_URL}?origin=${encodeURIComponent(window.location.origin)}`;
    const popup = window.open(
      authUrl,
      "utilitysync_google_popup",
      `popup=yes,width=${width},height=${height},left=${left},top=${top},scrollbars=yes`,
    );

    if (!popup) {
      setBusy(false);
      setError(
        "Popup was blocked by your browser. Allow popups or sign in with email.",
      );
      return;
    }

    let settled = false;
    let closeTimer;
    let timeoutTimer;

    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      window.clearInterval(closeTimer);
      window.clearTimeout(timeoutTimer);
      cleanupRef.current = null;
    };

    cleanupRef.current = cleanup;

    const onMessage = async (event) => {
      if (!ALLOWED_AUTH_ORIGINS.has(event.origin)) return;
      const data = event.data;
      if (!data || data.type !== "GOOGLE_AUTH_SUCCESS" || !data.token) return;

      settled = true;
      cleanup();

      try {
        await applySession({ token: data.token, user: data.user });
        onClose();
      } catch (err) {
        setError(err.message || "Failed to finish Google sign-in.");
      } finally {
        setBusy(false);
      }
    };

    window.addEventListener("message", onMessage);

    closeTimer = window.setInterval(() => {
      if (popup.closed) {
        cleanup();
        if (!settled) setBusy(false);
      }
    }, 400);

    timeoutTimer = window.setTimeout(() => {
      if (!settled) {
        cleanup();
        setBusy(false);
        setError("Google sign-in timed out. Please try again.");
      }
    }, 120000);
  };
}
