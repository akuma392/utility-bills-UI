import { GOOGLE_AUTH_URL } from "../../api/client";

export default function useGoogleAuthPopup({
  setBusy,
  setError,
}) {
  return () => {
    setError(null);
    setBusy(true);
    const authUrl = `${GOOGLE_AUTH_URL}?origin=${encodeURIComponent(window.location.origin)}`;
    window.location.assign(authUrl);
  };
}
