/**
 * Delete account Edge Function.
 * Expects: Authorization: Bearer <access_token> (session access_token, NOT refresh_token).
 * Verifies JWT via supabase.auth.getUser(), then deletes user storage + auth user with service role.
 */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const BUCKET = "closet";

const FN_HEADER = { "X-Delete-Account-Source": "edge-function" };

function jsonResponse(
  body: string,
  status: number,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(body, {
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      ...FN_HEADER,
      ...extraHeaders,
    },
    status,
  });
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const headers = req.headers ?? new Headers();
    const authHeader =
      headers.get?.("Authorization") ?? headers.get("Authorization") ?? null;

    if (!authHeader || typeof authHeader !== "string") {
      return jsonResponse(
        JSON.stringify({ error: "Missing Authorization header" }),
        401
      );
    }

    const trimmed = authHeader.trim();
    if (!trimmed.toLowerCase().startsWith("bearer ")) {
      return jsonResponse(
        JSON.stringify({
          error:
            "Invalid Authorization format. Expected: Bearer <access_token>",
        }),
        401
      );
    }

    const accessToken = trimmed.slice(7).trim();
    if (!accessToken) {
      return jsonResponse(
        JSON.stringify({ error: "Missing access token" }),
        401
      );
    }

    const supabaseUrl = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/$/, "");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!supabaseUrl || !anonKey) {
      return jsonResponse(
        JSON.stringify({ error: "Server configuration error" }),
        500
      );
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    });

    const {
      data: { user },
      error: userError,
    } = await authClient.auth.getUser(accessToken);

    if (userError || !user) {
      return jsonResponse(
        JSON.stringify({
          error:
            userError?.message ??
            "Invalid or expired JWT. Please sign in again.",
        }),
        401
      );
    }

    const userId = user.id;
    if (!userId) {
      return jsonResponse(
        JSON.stringify({ error: "Invalid user response" }),
        401
      );
    }

    if (!serviceRoleKey) {
      return jsonResponse(
        JSON.stringify({ error: "Server configuration error" }),
        500
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: files } = await adminClient.storage.from(BUCKET).list(userId);
    if (files?.length) {
      const paths = files.map((f) => `${userId}/${f.name}`);
      const batchSize = 100;
      for (let i = 0; i < paths.length; i += batchSize) {
        await adminClient.storage
          .from(BUCKET)
          .remove(paths.slice(i, i + batchSize));
      }
    }

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(
      userId
    );
    if (deleteError) {
      return jsonResponse(JSON.stringify({ error: deleteError.message }), 400);
    }

    return jsonResponse(JSON.stringify({ success: true }), 200);
  } catch (err) {
    return jsonResponse(
      JSON.stringify({
        error: err instanceof Error ? err.message : "Unknown error",
      }),
      500
    );
  }
});
