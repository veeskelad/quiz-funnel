import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { AnswerSchema, badRequest, forbidden, safeError } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";
import { validateAnswer } from "@/lib/answer-validation";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const { allowed } = await checkRateLimit(`answer:${ip}`);
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const parsed = AnswerSchema.safeParse(body);
    if (!parsed.success) return badRequest();

    const { session_id, step_id, step_type, answer_value, access_token } =
      parsed.data;

    // Ownership check
    const { data: session, error: sessionError } = await supabase
      .from("quiz_sessions")
      .select("access_token, quiz_slug, status")
      .eq("id", session_id)
      .single();

    if (sessionError || !session) return forbidden();
    if (session.access_token !== access_token) return forbidden();
    if (session.status !== "active") {
      return NextResponse.json({ error: "Session not active" }, { status: 409 });
    }

    const { valid } = validateAnswer(session.quiz_slug, step_id, step_type, answer_value);
    if (!valid) return badRequest();

    const { error } = await supabase
      .from("quiz_answers")
      .upsert(
        { session_id, step_id, step_type, answer_value },
        { onConflict: "session_id,step_id" }
      );

    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (e) {
    return safeError("quiz-answer", e);
  }
}
