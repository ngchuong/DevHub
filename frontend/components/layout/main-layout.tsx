"use client";

import { Header } from "./header";
import { Footer } from "./footer";
import dynamic from "next/dynamic";
import { useSessionTimeout } from "@/hooks/use-session-timeout";
import { apiClient } from "@/lib/api";

// Code splitting: Lazy load SessionTimeoutWarning (only needed when authenticated)
const SessionTimeoutWarning = dynamic(
  () => import("./session-timeout-warning").then((mod) => ({ default: mod.SessionTimeoutWarning })),
  { ssr: false }
);

export function MainLayout({ children }: { children: React.ReactNode }) {
  // Only enable session timeout if user is authenticated
  const token = apiClient.getToken();
  const isAuthenticated = !!token;

  const { showWarning, timeRemaining, extendSession } = useSessionTimeout({
    inactivityTimeout: 30 * 60 * 1000, // 30 minutes
    warningTime: 2 * 60 * 1000, // 2 minutes warning
    enableInactivityTimeout: isAuthenticated,
    enableTokenExpiration: isAuthenticated,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {isAuthenticated && (
        <SessionTimeoutWarning
          show={showWarning}
          timeRemaining={timeRemaining}
          onExtend={extendSession}
        />
      )}
    </div>
  );
}

