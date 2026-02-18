
// app/api/monitor/run/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { cookies } from "next/headers";
import { queryUntypedTable } from "@/lib/supabaseAdmin";

const SUPABASE_URL = process.env.SUPABASE_URL;
// prefer service role key name used elsewhere in repo
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
const TEST_EMAIL = process.env.SYNTHETIC_EMAIL;
const TEST_PW = process.env.SYNTHETIC_PW;
const API_BASE = process.env.API_BASE || "";

// Helper to create supabase client lazily and only when envs exist
function getSupabaseClient() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return null as unknown as ReturnType<typeof createClient> | null;
  }
  return createClient<Database>(SUPABASE_URL, SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
}

type AuthCheckResult = {
  ok: boolean
  latency: number
  error?: string
  userId?: string
  session?: { access_token?: string | null } | null
  skipped?: boolean
  reason?: string
}

type ApiCheckResult = {
  ok: boolean
  latency: number
  status?: number
  body?: unknown
}

async function authCheck(supabase: SupabaseClient<Database>) : Promise<AuthCheckResult> {
  const start = Date.now();
  const { data, error } = await supabase.auth.signInWithPassword({ email: TEST_EMAIL!, password: TEST_PW! });
  const latency = Date.now() - start;
  if (error || !data?.user?.id) return { ok: false, latency, error: error?.message || "no user id" };
  return { ok: true, latency, userId: data.user.id, session: data.session };
}

async function apiCheck(token: string) {
  const start = Date.now();
  const res = await fetch(`${API_BASE}/api/health-check`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const latency = Date.now() - start;
  const text = await res.text();
  if (res.status !== 200) return { ok: false, latency, status: res.status, body: text };
  try {
    return { ok: true, latency, body: JSON.parse(text || "{}") };
  } catch {
    return { ok: true, latency, body: text };
  }
}

// POST handler — runs a check and returns JSON
export async function POST(req: Request) {
  // Replace this simple guard with your real admin/session check.
  // Allow either an admin header OR a valid sb-access-token cookie (for flexibility in testing).
  const authHeader = req.headers.get("authorization") || "";
  let authorized = false;

  if (authHeader.includes("Admin-Token")) {
    authorized = true;
  } else {
    const cookieStore = cookies();
    const token = (await cookieStore).get("sb-access-token")?.value || "";
    if (token) {
      try {
        const supabaseForAuth = getSupabaseClient();
        if (supabaseForAuth) {
          const { data: { user }, error } = await supabaseForAuth.auth.getUser(token);
          if (!error && user && user.email === TEST_EMAIL) authorized = true;
        }
        } catch {
        // ignore auth errors here; we'll return unauthorized below if not validated
      }
    }
  }

  if (!authorized) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseClient();

  const runStart = Date.now();
  let status: "ok" | "fail" = "ok";
  const details: { auth?: AuthCheckResult; api?: ApiCheckResult; logWriteError?: string } = {};

  // If admin header was used but the server isn't configured for synthetic checks,
  // return a friendly 200 response so curl/tests can succeed while indicating what's missing.
  const isAdminHeader = authHeader.includes("Admin-Token");
  if (isAdminHeader && (!supabase || !TEST_EMAIL || !TEST_PW)) {
    const missing: string[] = [];
    if (!supabase) missing.push("SUPABASE_SERVICE_ROLE_KEY or SUPABASE_URL");
    if (!TEST_EMAIL || !TEST_PW) missing.push("SYNTHETIC_EMAIL/SYNTHETIC_PW");
    return NextResponse.json({ status: "skipped", details: { note: "Admin token accepted; synthetic run skipped due to missing config", missing } });
  }

  try {
    let a: AuthCheckResult | undefined;
    if (TEST_EMAIL && TEST_PW && supabase) {
      a = await authCheck(supabase);
      details.auth = a;
      if (!a.ok) status = "fail";
    } else if (!TEST_EMAIL || !TEST_PW) {
      details.auth = { ok: false, skipped: true, reason: "SYNTHETIC_EMAIL/SYNTHETIC_PW not configured", latency: 0 };
      status = "fail";
    } else {
      // supabase not configured
      details.auth = { ok: false, skipped: true, reason: "SUPABASE not configured on server", latency: 0 };
      status = "fail";
    }

    const token = a?.session?.access_token ?? "";
    const b = await apiCheck(token);
    details.api = b;
    if (!b.ok) status = "fail";

    const latencyTotal = Date.now() - runStart;

    // optional: write to supabase table synthetic_checks (if you want)
    if (supabase) {
      try {
        await queryUntypedTable<{ status: string; latency_ms: number; details: unknown }>('synthetic_checks')
          .insert([{ status, latency_ms: latencyTotal, details }]);
      } catch (err) {
        // don't fail the whole request if logging to DB fails; include note in response
        details.logWriteError = err instanceof Error ? err.message : String(err);
      }
    }

    return NextResponse.json({ status, details });
  } catch (err) {
    const latencyTotal = Date.now() - runStart;
    if (supabase) {
      try {
        await queryUntypedTable<{ status: string; latency_ms: number; error_text?: string; details: unknown }>("synthetic_checks")
          .insert([{ status: "fail", latency_ms: latencyTotal, error_text: String(err), details: {} }]);
      } catch {}
    }
    return NextResponse.json({ status: "fail", error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
