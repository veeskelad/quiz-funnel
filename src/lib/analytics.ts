import { posthog } from "@/lib/posthog";

type EventData = Record<string, string | number | boolean>;

export function trackEvent(
  name: string,
  sessionId: string | null,
  accessToken: string | null,
  data?: EventData
) {
  // GA4
  if (typeof window !== "undefined" && "gtag" in window) {
    const gtag = (window as Record<string, unknown>).gtag as
      | ((...args: unknown[]) => void)
      | undefined;
    gtag?.("event", name, data);
  }

  // PostHog (posthog-js queues events internally before init completes)
  if (typeof window !== "undefined") {
    posthog.capture(name, { ...data, session_id: sessionId });
  }

  // Supabase (server-side event)
  if (typeof window !== "undefined" && sessionId && accessToken) {
    fetch("/api/quiz/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId,
        access_token: accessToken,
        event_name: name,
        event_data: data,
      }),
    }).catch(() => {
      // analytics must not break the quiz
    });
  }
}
