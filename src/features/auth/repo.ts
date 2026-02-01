/**
 * Auth operations. Used by sign-in and verify-code screens.
 * OTP flow: signInWithOtp (send code) and verifyOtp (validate code).
 * Apple reviewer: test account can sign in with email + fixed 6-digit code (no email needed).
 */

import { supabase } from "@/lib/supabase";

export type AuthError = { message: string };

/** Apple reviewer test account. Tester enters this email and the fixed code to sign in without receiving an email. */
export const APPLE_REVIEWER_EMAIL = "reviewer@closetstories.com";

/** Fixed 6-digit code for Apple reviewer. When entered with APPLE_REVIEWER_EMAIL, signs in with stored password. */
export const APPLE_REVIEWER_CODE = "123456";

/**
 * Send a 6-digit OTP to the given email. Supabase must be configured to send OTP (not magic link).
 * For the Apple reviewer email, callers should skip sending and navigate to verify-code instead.
 */
export async function sendOtp(email: string): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: { shouldCreateUser: true },
  });
  return { error: error ? { message: error.message } : null };
}

/**
 * Sign in the Apple reviewer test account with password (no OTP). Used when user enters
 * APPLE_REVIEWER_EMAIL and APPLE_REVIEWER_CODE. Requires EXPO_PUBLIC_APPLE_REVIEWER_PASSWORD in env.
 */
export async function signInAppleReviewer(): Promise<{ error: AuthError | null }> {
  const password = process.env.EXPO_PUBLIC_APPLE_REVIEWER_PASSWORD;
  if (!password) {
    return { error: { message: "Reviewer sign-in is not configured" } };
  }
  const { error } = await supabase.auth.signInWithPassword({
    email: APPLE_REVIEWER_EMAIL,
    password,
  });
  return { error: error ? { message: error.message } : null };
}

/**
 * Verify the 6-digit OTP. On success, Supabase sets the session (persisted via SecureStore).
 * If email is APPLE_REVIEWER_EMAIL and token is APPLE_REVIEWER_CODE, signs in with password instead.
 */
export async function verifyOtp(
  email: string,
  token: string
): Promise<{ error: AuthError | null }> {
  const e = email.trim().toLowerCase();
  const code = token.replace(/\D/g, "");

  if (e === APPLE_REVIEWER_EMAIL && code === APPLE_REVIEWER_CODE) {
    return signInAppleReviewer();
  }

  const { error } = await supabase.auth.verifyOtp({
    email: e,
    token: code,
    type: "email",
  });
  return { error: error ? { message: error.message } : null };
}
