// PostHog is initialized via instrumentation-client.ts (Next.js 15.3+)
// This file re-exports posthog-js for use in analytics.ts and other modules
export { default as posthog } from "posthog-js";
