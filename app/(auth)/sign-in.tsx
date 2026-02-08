import { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { sendOtp, APPLE_REVIEWER_EMAIL } from "@/features/auth/repo";
import { getErrorMessage } from "@/lib/errors";
import { Button, Input, Card } from "@/ui/components";
import { useTheme } from "@/lib/theme";

export default function SignInScreen() {
  const theme = useTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const s = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: theme.colors.background.primary,
          justifyContent: "center" as const,
        },
        content: { padding: theme.spacing.lg },
        title: {
          ...theme.typography.display,
          color: theme.colors.text.primary,
          marginBottom: theme.spacing.xs,
        },
        subtitle: {
          fontSize: 15,
          fontWeight: "400" as const,
          color: theme.colors.text.secondary,
          marginBottom: theme.spacing.xl,
        },
        card: { marginBottom: theme.spacing.md },
        oauthCard: { opacity: 0.7 },
        comingSoonTitle: {
          ...theme.typography.label,
          color: theme.colors.text.secondary,
          marginBottom: theme.spacing.sm,
        },
        oauthBtn: { marginTop: theme.spacing.xs },
        helper: {
          ...theme.typography.caption,
          color: theme.colors.text.secondary,
          marginTop: theme.spacing.sm,
          textAlign: "left" as const,
        },
        helperItalic: {
          ...theme.typography.caption,
          color: theme.colors.text.secondary,
          fontStyle: "italic",
          textAlign: "center" as const,
          marginTop: theme.spacing.lg,
        },
      }),
    [theme]
  );

  async function handleSendCode() {
    const e = email.trim().toLowerCase();
    if (!e) {
      setError("Enter your email");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      if (e === APPLE_REVIEWER_EMAIL) {
        router.push({ pathname: "/verify-code", params: { email: e } });
        return;
      }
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
        <Text style={s.title}>Closet Stories</Text>
        <Text style={s.subtitle}>Your style, your stories.</Text>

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
            title="Continue"
            onPress={handleSendCode}
            loading={loading}
            disabled={loading}
          />
          <Text style={s.helper}>
            We'll send you a secure login link and a 6-digit code.
          </Text>
          <Text style={s.helperItalic}>
            New here? We'll create your account.
          </Text>
        </Card>

        {/* Commented out for App Store review – do not show "Coming soon" Google/SMS until implemented
        <Card style={[s.card, s.oauthCard]}>
          <Text style={s.comingSoonTitle}>Coming soon</Text>
          <Button
            title="Continue with Google"
            onPress={() => {}}
            variant="secondary"
            disabled
          />
          <Button
            title="Continue with SMS"
            onPress={() => {}}
            variant="secondary"
            disabled
            style={s.oauthBtn}
          />
        </Card>
        */}
      </View>
    </KeyboardAvoidingView>
  );
}
