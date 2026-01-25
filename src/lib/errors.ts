/**
 * Normalize Supabase and other errors into user-friendly messages.
 * Supabase/Postgrest returns plain objects { message, details, hint, code }, not Error instances.
 */

export function getErrorMessage(error: unknown): string {
  if (error == null) return "Something went wrong.";
  if (typeof error === "string") return error;
  if (error instanceof Error) {
    const msg = (error as Error & { message?: string }).message ?? "";
    const supa = error as { details?: string; hint?: string };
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
    if (msg) return msg;
    if (o.details) return o.details;
    if (o.hint) return o.hint;
  }
  return "Something went wrong.";
}
