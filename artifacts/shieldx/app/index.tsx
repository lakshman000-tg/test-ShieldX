import { Redirect } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { Logo } from "@/components/Logo";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";

export default function SplashScreen() {
  const colors = useColors();
  const { ready, user } = useShieldx();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1400);
    return () => clearTimeout(t);
  }, []);

  if (ready && !showSplash) {
    return <Redirect href={user ? "/(tabs)" : "/(auth)/login"} />;
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.background }]}>
      <Logo
        size={108}
        subtitle="Smart Mobile Anti-Theft & Fraud Link Detection"
      />
      <View style={styles.loaderWrap}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.loaderText, { color: colors.mutedForeground }]}>
          Initializing secure environment…
        </Text>
      </View>
      <Text style={[styles.footer, { color: colors.mutedForeground }]}>
        Academic CEH demo · v1.0
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 36,
  },
  loaderWrap: {
    alignItems: "center",
    gap: 10,
  },
  loaderText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.4,
  },
  footer: {
    position: "absolute",
    bottom: 32,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    letterSpacing: 0.6,
  },
});
