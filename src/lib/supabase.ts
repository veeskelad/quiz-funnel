import "server-only";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
  );
}

if (!supabaseUrl.includes("supabase.co")) {
  throw new Error("Invalid SUPABASE_URL format");
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// TODO: For production hardening, consider using anon key + RLS policies
// for read-only routes (GET /result) instead of service_role_key.
// service_role_key bypasses all RLS — any API route bug gives full DB access.
