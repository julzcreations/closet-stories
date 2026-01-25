import { useState } from "react";
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { sendOtp } from "@/features/auth/repo";
import { getErrorMessage } from "@/lib/errors";
import { Button, Input, Card } from "@/ui/components";
import { spacing, colors } from "@/lib/theme";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSendCode() {
    const e = email.trim().toLowerCase();
    if (!e) {
      setError("Enter your email");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { error: err } = await sendOtp(e);
      if (err) throw new Error(err.message);
      router.push({ pathname: "/verify-code", params: { email: e } });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={s.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={s.content}>
        <Text style={s.title}>Closet Canvas</Text>
        <Text style={s.subtitle}>Your closet is your canvas.</Text>

        <Card style={s.card}>
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            error={error ?? undefined}
            editable={!loading}
          />
          <Button
            title="Send login email"
            onPress={handleSendCode}
            loading={loading}
            disabled={loading}
          />
          <Text style={s.helper}>We'll send you a secure login link and a 6-digit code.</Text>
        </Card>

        <Card style={[s.card, s.oauthCard]}>
          <Button
            title="Continue with Google (Coming soon)"
            onPress={() => {}}
            variant="secondary"
            disabled
          />
          <Button
            title="Continue with SMS (Coming soon)"
            onPress={() => {}}
            variant="secondary"
            disabled
          />
        </Card>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: "center" },
  content: { padding: spacing.lg },
  title: { fontSize: 28, fontWeight: "700", color: colors.text, marginBottom: spacing.xs },
  subtitle: { fontSize: 15, color: colors.textMuted, marginBottom: spacing.xl },
  card: { marginBottom: spacing.md },
  oauthCard: { opacity: 0.7 },
  helper: { fontSize: 13, color: colors.textMuted, marginTop: spacing.sm, textAlign: "center" },
});
