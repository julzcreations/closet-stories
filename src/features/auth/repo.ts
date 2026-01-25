/**
 * Auth operations. Used by sign-in and verify-code screens.
 * OTP flow: signInWithOtp (send code) and verifyOtp (validate code).
 */

import { supabase } from "@/lib/supabase";

export type AuthError = { message: string };

/**
 * Send a 6-digit OTP to the given email. Supabase must be configured to send OTP (not magic link).
 */
export async function sendOtp(email: string): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: true },
  });
  return { error: error ? { message: error.message } : null };
}

/**
 * Verify the 6-digit OTP. On success, Supabase sets the session (persisted via SecureStore).
 */
export async function verifyOtp(
  email: string,
  token: string
): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token,
    type: "email",
  });
  return { error: error ? { message: error.message } : null };
}
