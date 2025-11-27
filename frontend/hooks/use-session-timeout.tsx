"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";
import { isTokenExpired } from "@/lib/utils";
import { useAppDispatch } from "@/lib/store/hooks";
import { logoutUser } from "@/lib/store/slices/authSlice";

interface UseSessionTimeoutOptions {
    /** Inactivity timeout in milliseconds (default: 30 minutes) */
    inactivityTimeout?: number;
    /** Warning time before logout in milliseconds (default: 2 minutes) */
    warningTime?: number;
    /** Enable inactivity timeout (default: true) */
    enableInactivityTimeout?: boolean;
    /** Enable token expiration check (default: true) */
    enableTokenExpiration?: boolean;
}

export function useSessionTimeout(options: UseSessionTimeoutOptions = {}) {
    const {
        inactivityTimeout = 30 * 60 * 1000, // 30 minutes
        warningTime = 2 * 60 * 1000, // 2 minutes
        enableInactivityTimeout = true,
        enableTokenExpiration = true,
    } = options;

    const router = useRouter();
    const dispatch = useAppDispatch();
    const [showWarning, setShowWarning] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(0);

    const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
    const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
    const tokenCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const timeUpdateIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const lastActivityRef = useRef<number>(Date.now());

    const handleLogout = useCallback(async () => {
        // Clear all timers
        if (inactivityTimerRef.current) {
            clearTimeout(inactivityTimerRef.current);
        }
        if (warningTimerRef.current) {
            clearTimeout(warningTimerRef.current);
        }
        if (timeUpdateIntervalRef.current) {
            clearInterval(timeUpdateIntervalRef.current);
        }

        setShowWarning(false);

        try {
            await dispatch(logoutUser()).unwrap();
            apiClient.removeToken();
            router.push("/login");
            router.refresh();
        } catch (error) {
            console.error("Logout failed:", error);
            // Still redirect even if logout request fails
            apiClient.removeToken();
            router.push("/login");
            router.refresh();
        }
    }, [dispatch, router]);

    const resetInactivityTimer = useCallback(() => {
        // Clear existing timers
        if (inactivityTimerRef.current) {
            clearTimeout(inactivityTimerRef.current);
        }
        if (warningTimerRef.current) {
            clearTimeout(warningTimerRef.current);
        }
        if (timeUpdateIntervalRef.current) {
            clearInterval(timeUpdateIntervalRef.current);
        }

        if (!enableInactivityTimeout) return;

        lastActivityRef.current = Date.now();
        setShowWarning(false);

        const warningDelay = inactivityTimeout - warningTime;

        // Set warning timer to show warning before logout
        warningTimerRef.current = setTimeout(() => {
            setShowWarning(true);

            // Update time remaining every second
            timeUpdateIntervalRef.current = setInterval(() => {
                const elapsed = Date.now() - (lastActivityRef.current + warningDelay);
                const remaining = Math.max(0, warningTime - elapsed);
                setTimeRemaining(remaining);

                if (remaining <= 0) {
                    if (timeUpdateIntervalRef.current) {
                        clearInterval(timeUpdateIntervalRef.current);
                    }
                }
            }, 1000);

            // Set final logout timer for the warning period
            // Clear the original inactivity timer first
            if (inactivityTimerRef.current) {
                clearTimeout(inactivityTimerRef.current);
            }

            inactivityTimerRef.current = setTimeout(() => {
                if (timeUpdateIntervalRef.current) {
                    clearInterval(timeUpdateIntervalRef.current);
                }
                handleLogout();
            }, warningTime);
        }, warningDelay);

        // Set main logout timer (will be cleared when warning shows)
        inactivityTimerRef.current = setTimeout(() => {
            if (timeUpdateIntervalRef.current) {
                clearInterval(timeUpdateIntervalRef.current);
            }
            handleLogout();
        }, inactivityTimeout);
    }, [enableInactivityTimeout, inactivityTimeout, warningTime, handleLogout]);

    const handleActivity = useCallback(() => {
        resetInactivityTimer();
    }, [resetInactivityTimer]);

    const extendSession = useCallback(() => {
        resetInactivityTimer();
        setShowWarning(false);
    }, [resetInactivityTimer]);

    // Check token expiration periodically
    useEffect(() => {
        if (!enableTokenExpiration) return;

        const checkTokenExpiration = () => {
            const token = apiClient.getToken();
            if (token && isTokenExpired(token)) {
                handleLogout();
            }
        };

        // Check immediately
        checkTokenExpiration();

        // Check every 30 seconds
        tokenCheckIntervalRef.current = setInterval(checkTokenExpiration, 30000);

        return () => {
            if (tokenCheckIntervalRef.current) {
                clearInterval(tokenCheckIntervalRef.current);
            }
        };
    }, [enableTokenExpiration, handleLogout]);

    // Setup inactivity timeout and activity listeners
    useEffect(() => {
        if (!enableInactivityTimeout) return;

        // Start the timer
        resetInactivityTimer();

        // Listen for user activity
        const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart", "click"];
        events.forEach((event) => {
            window.addEventListener(event, handleActivity, true);
        });

        // Listen for token expiration event
        const handleTokenExpired = () => {
            handleLogout();
        };
        window.addEventListener("token-expired", handleTokenExpired);

        return () => {
            // Cleanup
            events.forEach((event) => {
                window.removeEventListener(event, handleActivity, true);
            });
            window.removeEventListener("token-expired", handleTokenExpired);

            if (inactivityTimerRef.current) {
                clearTimeout(inactivityTimerRef.current);
            }
            if (warningTimerRef.current) {
                clearTimeout(warningTimerRef.current);
            }
            if (timeUpdateIntervalRef.current) {
                clearInterval(timeUpdateIntervalRef.current);
            }
        };
    }, [enableInactivityTimeout, resetInactivityTimer, handleActivity, handleLogout]);

    return {
        showWarning,
        timeRemaining,
        extendSession,
    };
}

