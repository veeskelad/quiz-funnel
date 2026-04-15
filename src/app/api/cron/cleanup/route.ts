import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from("quiz_sessions")
      .update({ status: "abandoned" })
      .eq("status", "active")
      .lt("created_at", cutoff)
      .select("id");

    if (error) throw error;

    const count = data?.length ?? 0;
    console.log(`[cron/cleanup] Abandoned ${count} stale sessions`);

    return NextResponse.json({ ok: true, abandoned: count });
  } catch (e) {
    const message = e instanceof Error ? e.message : "unknown";
    console.error(`[cron/cleanup] ${message}`);
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 });
  }
}
