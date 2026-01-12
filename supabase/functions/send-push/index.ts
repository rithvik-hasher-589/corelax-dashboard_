// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

// Setup type definitions for built-in Supabase Runtime APIs
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const GOOGLE_TOKEN_URL = "https://sts.googleapis.com/v1/token";

// async function getGoogleAccessToken() {
//   const res = await fetch(GOOGLE_TOKEN_URL, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       audience:
//         "//iam.googleapis.com/projects/921770753792/locations/global/workloadIdentityPools/supabase-pool/providers/supabase-oidc",
//       grantType: "urn:ietf:params:oauth:grant-type:token-exchange",
//       requestedTokenType: "urn:ietf:params:oauth:token-type:access_token",
//       subjectTokenType: "urn:ietf:params:oauth:token-type:jwt",
//       subjectToken: Deno.env.get("SUPABASE_JWT"),
//       scope: "https://www.googleapis.com/auth/firebase.messaging",
//     }),
//   });

//   const json = await res.json();
//   return json.access_token;
// }
async function getGoogleAccessToken(jwt: string) {
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      audience:
        "//iam.googleapis.com/projects/921770753792/locations/global/workloadIdentityPools/supabase-pool/providers/supabase-oidc",
      grantType: "urn:ietf:params:oauth:grant-type:token-exchange",
      requestedTokenType: "urn:ietf:params:oauth:token-type:access_token",
      subjectTokenType: "urn:ietf:params:oauth:token-type:jwt",
      subjectToken: jwt,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
    }),
  });

  const json = await res.json();
  if (!json.access_token) {
    throw new Error(`STS failed: ${JSON.stringify(json)}`);
  }
  return json.access_token;
}

// NOTE: we intentionally do NOT use a service account or Firebase Admin SDK.
// Messaging is performed via Workload Identity STS token exchange + FCM HTTP v1.

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }
    
    // Extract JWT from Authorization header
    const auth = req.headers.get("authorization");
    if (!auth?.startsWith("Bearer ")) {
      return new Response("Missing Authorization header", { status: 401 });
    }
    const jwt = auth.replace("Bearer ", "");

    const { notification_id } = await req.json();
    if (!notification_id) {
      return new Response("Missing notification_id", { status: 400 });
    }


    // Create Supabase admin client
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // 1. Fetch notification
    const { data: notification, error: nErr } = await supabase
      .from("notifications")
      .select("*")
      .eq("id", notification_id)
      .single();

    if (nErr || !notification) {
      return new Response("Notification not found", { status: 404 });
    }

    // 2. Fetch user_notifications
    const { data: userNotifs } = await supabase
      .from("user_notifications")
      .select("user_id")
      .eq("notification_id", notification_id);

    const userIds = (userNotifs ?? []).map((u) => u.user_id);
    if (userIds.length === 0) {
      return Response.json({ message: "No users to notify" });
    }

    // 3. Fetch FCM tokens
    const { data: tokensRows } = await supabase
      .from("user_fcm_tokens")
      .select("fcm_token")
      .in("user_id", userIds);

    const tokens = (tokensRows ?? [])
      .map((r) => r.fcm_token)
      .filter(Boolean);

    if (tokens.length === 0) {
      return Response.json({ message: "No FCM tokens found" });
    }

    // 4. Send push (Workload Identity STS token exchange + FCM HTTP v1)
    let successCount = 0
    let failureCount = 0

    const accessToken = await getGoogleAccessToken(jwt)
    const projectId = Deno.env.get("FIREBASE_PROJECT_ID") || "corelax-dev"

    // Send messages in parallel but limit concurrency to avoid overwhelming the STS/FCM endpoints
    const concurrency = 30
    const chunks: string[][] = []
    for (let i = 0; i < tokens.length; i += concurrency) {
      chunks.push(tokens.slice(i, i + concurrency))
    }

    for (const chunk of chunks) {
      const results = await Promise.allSettled(
        chunk.map(async (tok) => {
          const res = await fetch(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              message: {
                token: tok,
                notification: { title: notification.title, body: notification.body },
                data: { notification_id: String(notification.id) },
              },
            }),
          })

          if (!res.ok) {
            const txt = await res.text()
            throw new Error(txt || `${res.status}`)
          }
          return res
        })
      )

      results.forEach((r) => {
        if (r.status === "fulfilled") successCount++
        else failureCount++
      })
    }

    return Response.json({
      success: successCount,
      failure: failureCount,
      total: tokens.length,
    })
  } catch (e) {
    console.error(e);
    return new Response("Internal error", { status: 500 });
  }
},{ verifyJWT: false });

/* To invoke locally:

  1. Run `supabase start` (see: https://supabase.com/docs/reference/cli/supabase-start)
  2. Make an HTTP request:

  curl -i --location --request POST 'http://127.0.0.1:0/functions/v1/send-push' \
    --header 'Authorization: Bearer ' \
    --header 'Content-Type: application/json' \
    --data '{"name":"Functions"}'

*/
