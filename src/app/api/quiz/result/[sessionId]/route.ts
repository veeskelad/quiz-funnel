import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { ResultTokenSchema, forbidden, notFound, safeError } from "@/lib/validation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;

    // Validate sessionId is UUID
    const idParsed = z.string().uuid().safeParse(sessionId);
    if (!idParsed.success) return notFound();

    // Validate token from HttpOnly cookie
    const token = req.cookies.get('quiz_token')?.value;
    const tokenParsed = ResultTokenSchema.safeParse({ token });
    if (!tokenParsed.success) return forbidden();

    // Fetch session (include access_token for comparison, but don't return it)
    const { data: session, error: sessionError } = await supabase
      .from("quiz_sessions")
      .select("id, access_token, quiz_slug, status, started_at, completed_at")
      .eq("id", sessionId)
      .single();

    if (sessionError || !session) return notFound();
    if (session.access_token !== tokenParsed.data.token) return forbidden();

    // Fetch answers
    const { data: answers, error: answersError } = await supabase
      .from("quiz_answers")
      .select("*")
      .eq("session_id", sessionId)
      .order("answered_at");

    if (answersError) throw answersError;

    // Track result view (fire-and-forget)
    supabase
      .from("analytics_events")
      .insert({ session_id: sessionId, event_name: "result_viewed", event_data: { quiz_slug: session.quiz_slug } })
      .then(() => {});

    // Strip access_token before returning
    const { access_token: _token, ...safeSession } = session;

    return NextResponse.json({ session: safeSession, answers });
  } catch (e) {
    return safeError("quiz-result", e);
  }
}
