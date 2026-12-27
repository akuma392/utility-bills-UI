import { useCallback, useEffect, useRef, useState } from "react";
import { utilitiesApi } from "../api/client";

export function useBackendHealth() {
    const initialCheckStarted = useRef(false);
    const checkInFlight = useRef(false);
    const [health, setHealth] = useState({
        status: "checking",
        mongo: "UNKNOWN",
        online: false,
        checking: true,
    });

    const checkHealth = useCallback(async () => {
        if (checkInFlight.current) return;
        checkInFlight.current = true;
        setHealth((prev) => ({ ...prev, checking: true }));
        try {
            const data = await utilitiesApi.getHealth();
            setHealth({
                status: data?.status || "ok",
                mongo: data?.mongo || "UNKNOWN",
                queue: data?.queue || null,
                online: data?.status === "ok",
                checking: false,
            });
        } catch {
            setHealth({
                status: "offline",
                mongo: "DOWN",
                online: false,
                checking: false,
            });
        }
        finally {
            checkInFlight.current = false;
        }
    }, []);

    useEffect(() => {
        if (!initialCheckStarted.current) {
            initialCheckStarted.current = true;
            checkHealth();
        }
    }, [checkHealth]);

    return { health, checkHealth };
}