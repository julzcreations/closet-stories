/**
 * Normalize Supabase and other errors into user-friendly messages.
 * Supabase/Postgrest returns plain objects { message, details, hint, code }, not Error instances.
 */

/** User-friendly message when Supabase returns "email rate limit exceeded" or 429. */
const RATE_LIMIT_MSG =
  "Too many login emails sent. Please wait about an hour and try again.";

function isRateLimitError(msg: string): boolean {
  const m = msg.toLowerCase();
  return (
    m.includes("rate limit") ||
    m.includes("rate_limit") ||
    m.includes("email rate limit") ||
    m.includes("429") ||
    m.includes("too many requests")
  );
}

export function getErrorMessage(error: unknown): string {
  if (error == null) return "Something went wrong.";
  if (typeof error === "string") return isRateLimitError(error) ? RATE_LIMIT_MSG : error;
  if (error instanceof Error) {
    const msg = (error as Error & { message?: string }).message ?? "";
    const supa = error as { details?: string; hint?: string };
    if (isRateLimitError(msg) || (supa.details && isRateLimitError(supa.details))) return RATE_LIMIT_MSG;
    if (supa.details) return supa.details;
    if (supa.hint) return supa.hint;
    if (msg.includes("fetch") || msg.includes("network")) return "Network error. Check your connection.";
    if (msg.includes("JWT") || msg.includes("session")) return "Session expired. Please sign in again.";
    return msg || "Something went wrong.";
  }
  // Supabase/Postgrest: plain object with message, details, hint
  if (typeof error === "object" && error !== null) {
    const o = error as { message?: unknown; details?: string; hint?: string };
    const msg = typeof o.message === "string" && o.message ? o.message : null;
    if (msg && isRateLimitError(msg)) return RATE_LIMIT_MSG;
    if (msg) return msg;
    if (o.details && isRateLimitError(o.details)) return RATE_LIMIT_MSG;
    if (o.details) return o.details;
    if (o.hint) return o.hint;
  }
  return "Something went wrong.";
}
