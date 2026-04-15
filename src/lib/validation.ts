import { z } from "zod";
import { NextResponse } from "next/server";

// ── Constants ──

export const VALID_SLUGS = ["burnout", "breakup", "confidence"] as const;

export const VALID_STEP_TYPES = [
  "single-select",
  "multi-select",
  "likert",
  "image-cards",
  "text-input",
  "interstitial",
  "loading",
  "email-capture",
  "paywall",
] as const;

const MAX_PAYLOAD_SIZE = 10240; // 10KB

export const VALID_EVENT_NAMES = [
  "quiz_started",
  "step_viewed",
  "answer_submitted",
  "quiz_completed",
  "quiz_abandoned",
  "email_captured",
  "email_submit_failed",
  "result_viewed",
  "share_clicked",
  "paywall_viewed",
  "paywall_cta_clicked",
  "paywall_pricing_scrolled",
  "plan_selected",
] as const;

// ── Reusable primitives ──

const uuidSchema = z.string().uuid();
const slugSchema = z.enum(VALID_SLUGS);
const stepTypeSchema = z.enum(VALID_STEP_TYPES);

// ── Endpoint Schemas ──

export const SessionSchema = z.object({
  quiz_slug: slugSchema,
});

export const AnswerSchema = z.object({
  session_id: uuidSchema,
  step_id: z.string().min(1).max(200),
  step_type: stepTypeSchema,
  answer_value: z.unknown().refine(
    (val) => {
      const s = JSON.stringify(val);
      return s === undefined || s.length <= MAX_PAYLOAD_SIZE;
    },
    { message: "Payload too large" }
  ),
  access_token: uuidSchema,
});

export const EmailSchema = z.object({
  session_id: uuidSchema,
  email: z.string().email().max(254),
  quiz_slug: slugSchema,
  access_token: uuidSchema,
});

export const EventSchema = z.object({
  session_id: uuidSchema,
  access_token: uuidSchema,
  event_name: z.enum(VALID_EVENT_NAMES),
  event_data: z
    .unknown()
    .refine(
      (val) => {
        if (val === undefined) return true;
        const s = JSON.stringify(val);
        return s === undefined || s.length <= MAX_PAYLOAD_SIZE;
      },
      { message: "Payload too large" }
    )
    .optional(),
});

export const ResultTokenSchema = z.object({
  token: uuidSchema,
});

// ── Error helpers ──

export function badRequest() {
  return NextResponse.json({ error: "Invalid request" }, { status: 400 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export function notFound() {
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export function safeError(tag: string, e: unknown) {
  const message = e instanceof Error ? e.message : "unknown error";
  console.error(`[${tag}] ${message}`);
  return NextResponse.json(
    { error: "Something went wrong" },
    { status: 500 }
  );
}
