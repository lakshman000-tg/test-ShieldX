import { useRouter } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { Logo } from "@/components/Logo";
import { PrimaryButton } from "@/components/PrimaryButton";
import { TextField } from "@/components/TextField";
import { useColors } from "@/hooks/useColors";
import { supabase } from "../../lib/supabase";

export default function RegisterScreen() {
  const colors = useColors();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError(null);

    if (!name.trim() || !email.trim() || !password) {
      setError("Name, email, and password are required");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error) {
        setError(error.message);
        return;
      }

      const userId = data.user?.id;

      if (userId) {
        const { error: profileError } = await supabase
          .from("profiles")
          .insert({
            id: userId,
            name: name.trim(),
            phone: phone.trim(),
            emergency_name: emergencyName.trim(),
            emergency_phone: emergencyPhone.trim(),
          });

        if (profileError) {
          setError(profileError.message);
          return;
        }
      }

      router.replace("/(auth)/login");
    } catch (err) {
      console.log("REGISTER ERROR:", err);
      setError("Registration failed");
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
          <Logo size={64} subtitle="Set up your profile and emergency contact." />
        </View>
        <View style={styles.form}>
          <TextField
            label="Full Name"
            icon="user"
            placeholder="Your name"
            value={name}
            onChangeText={setName}
          />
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
            label="Phone"
            icon="phone"
            placeholder="+1 555 000 0000"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <TextField
            label="Emergency Contact Name"
            icon="users"
            placeholder="e.g. Parent or friend"
            value={emergencyName}
            onChangeText={setEmergencyName}
          />
          <TextField
            label="Emergency Contact Phone"
            icon="phone-call"
            placeholder="+1 555 000 0000"
            keyboardType="phone-pad"
            value={emergencyPhone}
            onChangeText={setEmergencyPhone}
          />
          <TextField
            label="Password"
            icon="lock"
            placeholder="At least 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            error={error}
          />
          <PrimaryButton
            label="Create Account"
            icon="user-plus"
            onPress={onSubmit}
            loading={loading}
          />
          <View style={styles.footer}>
            <Text style={{ color: colors.mutedForeground }}>
              Already registered?{" "}
            </Text>
            <Text
              style={[styles.linkText, { color: colors.primary }]}
              onPress={() => router.replace("/(auth)/login")}
            >
              Sign in
            </Text>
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
    paddingTop: 56,
    gap: 28,
  },
  header: { alignItems: "center" },
  form: { gap: 14 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
  linkText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
});
