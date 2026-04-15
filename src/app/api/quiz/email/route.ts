import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { EmailSchema, badRequest, forbidden, safeError } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";
import { getPostHogClient } from "@/lib/posthog-server";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const { allowed } = await checkRateLimit(`email:${ip}`);
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const parsed = EmailSchema.safeParse(body);
    if (!parsed.success) return badRequest();

    const { session_id, quiz_slug, access_token } = parsed.data;
    const email = parsed.data.email.toLowerCase().trim();

    const { data, error } = await supabase.rpc("submit_quiz_email", {
      p_session_id: session_id,
      p_email: email,
      p_quiz_slug: quiz_slug,
      p_access_token: access_token,
    });

    if (error) throw error;

    if (!data?.[0]?.success) {
      const errorCode = data?.[0]?.error_code;
      if (errorCode === "unauthorized") {
        console.error("[quiz-email] unauthorized", { session_id: parsed.data.session_id });
        return forbidden();
      }
      return safeError("quiz-email", new Error(errorCode || "unknown"));
    }

    const posthog = getPostHogClient();
    posthog.identify({
      distinctId: session_id,
      properties: { email },
    });
    posthog.capture({
      distinctId: session_id,
      event: "email_saved",
      properties: { quiz_slug, session_id },
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set('quiz_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: `/quiz/${quiz_slug}`,
      maxAge: 0, // Clear the cookie
    });
    return response;
  } catch (e) {
    return safeError("quiz-email", e);
  }
}
