import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { Logo } from "@/components/Logo";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField } from "@/components/TextField";
import { useColors } from "@/hooks/useColors";
import { supabase } from "../../lib/supabase";
import {
  checkIsNewDevice,
  saveCurrentDevice,
  saveLoginEvent,
} from "../../utils/deviceService";

export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError(null);

    if (!email.trim() || !password) {
      setError("Enter your email and password");
      return;
    }

    try {
      setLoading(true);

      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      await saveCurrentDevice();
      await saveLoginEvent();

      const isNew = await checkIsNewDevice();
      if (isNew) {
        Alert.alert(
          "New device login",
          "This device was just added to your account. If this wasn't you, go to Profile → Active Login Devices and remove it.",
          [{ text: "OK" }]
        );
      }

      router.replace("/(tabs)");
    } catch (err) {
      console.log("LOGIN ERROR:", err);
      setError("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
      >
        <View style={styles.header}>
          <Logo size={72} subtitle="Welcome back. Stay protected." />
        </View>
        <View style={styles.form}>
          <TextField
            label="Email"
            icon="mail"
            placeholder="you@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
          <TextField
            label="Password"
            icon="lock"
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={error}
          />
          <Link href="/(auth)/forgot" style={styles.link}>
            <Text style={[styles.linkText, { color: colors.primary }]}>
              Forgot password?
            </Text>
          </Link>
          <PrimaryButton
            label="Sign In"
            icon="log-in"
            onPress={onSubmit}
            loading={loading}
          />
          <View style={styles.footer}>
            <Text style={{ color: colors.mutedForeground }}>
              New to ShieldX?{" "}
            </Text>
            <Link href="/(auth)/register">
              <Text style={[styles.linkText, { color: colors.primary }]}>
                Create an account
              </Text>
            </Link>
          </View>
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
    gap: 32,
  },
  header: { alignItems: "center", marginTop: 12 },
  form: { gap: 16 },
  link: { alignSelf: "flex-end" },
  linkText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
});
