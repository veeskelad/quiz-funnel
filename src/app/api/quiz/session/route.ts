import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { SessionSchema, badRequest, safeError } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";
import { getPostHogClient } from "@/lib/posthog-server";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const { allowed } = await checkRateLimit(`session:${ip}`);
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const parsed = SessionSchema.safeParse(body);
    if (!parsed.success) return badRequest();

    const { quiz_slug } = parsed.data;
    const access_token = crypto.randomUUID();

    const user_agent = req.headers.get("user-agent") ?? undefined;
    const referrer = req.headers.get("referer") ?? undefined;

    const url = new URL(req.url);
    const utm_source = url.searchParams.get("utm_source") ?? undefined;
    const utm_medium = url.searchParams.get("utm_medium") ?? undefined;
    const utm_campaign = url.searchParams.get("utm_campaign") ?? undefined;
    const utm_content = url.searchParams.get("utm_content") ?? undefined;
    const utm_term = url.searchParams.get("utm_term") ?? undefined;

    const { data, error } = await supabase
      .from("quiz_sessions")
      .insert({
        quiz_slug,
        access_token,
        status: "active",
        user_agent,
        referrer,
        utm_source,
        utm_medium,
        utm_campaign,
        utm_content,
        utm_term,
      })
      .select("id")
      .single();

    if (error) throw error;

    getPostHogClient().capture({
      distinctId: data.id,
      event: "session_created",
      properties: {
        quiz_slug,
        utm_source,
        utm_medium,
        utm_campaign,
        utm_content,
        utm_term,
        referrer,
      },
    });

    const response = NextResponse.json({ id: data.id, access_token });
    response.cookies.set('quiz_token', access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 86400,
    });
    return response;
  } catch (e) {
    return safeError("quiz-session", e);
  }
}
