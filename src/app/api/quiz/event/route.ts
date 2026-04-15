import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { EventSchema, badRequest } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/ratelimit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const { allowed } = await checkRateLimit(`event:${ip}`, "event");
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await req.json();
    const parsed = EventSchema.safeParse(body);
    if (!parsed.success) return badRequest();

    const { session_id, access_token, event_name, event_data } = parsed.data;

    // Verify session ownership
    if (session_id) {
      const { data: session } = await supabase
        .from("quiz_sessions")
        .select("access_token")
        .eq("id", session_id)
        .single();

      if (!session || session.access_token !== access_token) {
        return NextResponse.json({ ok: true }); // silent drop
      }
    }

    await supabase
      .from("analytics_events")
      .insert({ session_id, event_name, event_data });
  } catch (e) {
    // Analytics must not fail the client
    console.error("[quiz-event]", e);
  }

  return NextResponse.json({ ok: true });
}
