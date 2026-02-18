// app/api/monitor/history/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
// repo prefers SUPABASE_SERVICE_ROLE_KEY for server-side admin operations
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

function getSupabaseClient() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    // If envs are missing, return null so the route can gracefully return an empty history
    return null as unknown as ReturnType<typeof createClient> | null;
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
}

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      // no DB configured in this environment — return empty list so the UI can still render
      return NextResponse.json([]);
    }

    const { data, error } = await supabase.from("synthetic_checks").select("*").order("created_at", { ascending: false }).limit(50);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data || []);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
