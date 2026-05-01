import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { Logo } from "@/components/Logo";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField } from "@/components/TextField";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";

export default function ForgotScreen() {
  const colors = useColors();
  const router = useRouter();
  const { resetPassword } = useShieldx();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError(null);
    setSuccess(null);
    if (!email.trim() || !password) {
      setError("Provide email and a new password");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    const ok = await resetPassword(email, password);
    setLoading(false);
    if (!ok) {
      setError("No account on this device matches that email");
      return;
    }
    setSuccess("Password updated. You can now sign in.");
    setTimeout(() => router.replace("/(auth)/login"), 1200);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
      >
        <View style={styles.header}>
          <Logo size={64} subtitle="Reset your local demo password." />
        </View>
        <View style={styles.form}>
          <TextField
            label="Email"
            icon="mail"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextField
            label="New Password"
            icon="lock"
            placeholder="At least 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={error}
          />
          {success ? (
            <Text style={[styles.success, { color: colors.success }]}>
              {success}
            </Text>
          ) : null}
          <PrimaryButton
            label="Update Password"
            icon="refresh-cw"
            onPress={onSubmit}
            loading={loading}
          />
          <PrimaryButton
            label="Back to sign in"
            icon="arrow-left"
            variant="ghost"
            onPress={() => router.replace("/(auth)/login")}
          />
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 80,
    gap: 28,
  },
  header: { alignItems: "center" },
  form: { gap: 16 },
  success: { fontFamily: "Inter_500Medium", fontSize: 13 },
});
