import { useState, useEffect, useMemo } from "react";
import { Text, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { verifyOtp, sendOtp } from "@/features/auth/repo";
import { getErrorMessage } from "@/lib/errors";
import { Button, Input, Screen } from "@/ui/components";
import { useTheme } from "@/lib/theme";

const RESEND_COOLDOWN_SEC = 15;

export default function VerifyCodeScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = (params.email ?? "").trim().toLowerCase();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldownSec, setResendCooldownSec] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!email) router.replace("/sign-in");
  }, [email, router]);

  useEffect(() => {
    if (resendCooldownSec <= 0) return;
    const t = setInterval(() => setResendCooldownSec((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendCooldownSec]);

  async function handleVerify(codeOverride?: string) {
    if (loading) return;
    const raw = (codeOverride ?? code).replace(/\D/g, "");
    if (raw.length !== 6) {
      setError("Enter the 6-digit code from your email");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { error: err } = await verifyOtp(email, raw);
      if (err) throw new Error(err.message);
      router.replace("/(tabs)/closet");
    } catch {
      setError("That code is invalid or expired");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendCooldownSec > 0 || resendLoading) return;
    setError(null);
    setResendLoading(true);
    try {
      const { error: err } = await sendOtp(email);
      if (err) throw new Error(err.message);
      setResendCooldownSec(RESEND_COOLDOWN_SEC);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setResendLoading(false);
    }
  }

  const s = useMemo(
    () =>
      StyleSheet.create({
        center: { flex: 1, justifyContent: "center" as const, padding: theme.spacing.lg },
        title: { ...theme.typography.heading, color: theme.colors.text.primary, marginBottom: theme.spacing.xs },
        subtitle: { fontSize: 15, color: theme.colors.text.secondary, marginBottom: theme.spacing.sm },
        emailLabel: { ...theme.typography.label, color: theme.colors.text.secondary, marginBottom: theme.spacing.xl },
        resendBtn: { marginTop: theme.spacing.md },
      }),
    [theme]
  );

  if (!email) return null;

  return (
    <Screen scroll style={{ justifyContent: "center" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={s.center}
      >
        <Text style={s.title}>Enter your code</Text>
        <Text style={s.subtitle}>You can paste the 6-digit code from your email, or tap the login link instead.</Text>
        <Text style={s.emailLabel}>Code sent to {email}</Text>

        <Input
          label="Code"
          value={code}
          onChangeText={(t) => {
            const next = t.replace(/\D/g, "").slice(0, 6);
            setCode(next);
            setError(null);
            if (next.length === 6) handleVerify(next);
          }}
          placeholder="000000"
          keyboardType="number-pad"
          maxLength={6}
          error={error ?? undefined}
          editable={!loading}
          returnKeyType="done"
          onSubmitEditing={() => handleVerify()}
        />

        <Button
          title="Verify code"
          onPress={handleVerify}
          loading={loading}
          disabled={loading || code.replace(/\D/g, "").length !== 6}
        />

        <Button
          title={resendCooldownSec > 0 ? `Resend email (${resendCooldownSec}s)` : "Resend email"}
          onPress={handleResend}
          variant="ghost"
          disabled={resendCooldownSec > 0 || resendLoading}
          loading={resendLoading}
          style={s.resendBtn}
          textStyle={{ color: theme.colors.espresso }}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}
