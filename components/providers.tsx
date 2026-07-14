"use client";

import { SessionProvider, useSession } from "next-auth/react";
import posthog from "posthog-js";
import { useEffect } from "react";

function PostHogSetup() {
  useEffect(() => {
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN!, {
      api_host: "/ingest",
      ui_host: "https://eu.posthog.com",
      defaults: "2026-01-30",
      capture_exceptions: true,
      debug: process.env.NODE_ENV === "development",
    });
  }, []);

  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.id) {
      posthog.identify(session.user.id, {
        name: session.user.name ?? undefined,
      });
    } else if (status === "unauthenticated") {
      posthog.reset();
    }
  }, [session, status]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <PostHogSetup />
      {children}
    </SessionProvider>
  );
}
