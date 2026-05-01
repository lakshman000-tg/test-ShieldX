import { Feather } from "@expo/vector-icons";
import { Stack } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenContainer } from "@/components/ScreenContainer";
import { SectionCard } from "@/components/SectionCard";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";

const ITEMS: { icon: keyof typeof Feather.glyphMap; title: string; body: string }[] = [
  {
    icon: "map-pin",
    title: "Location (foreground only)",
    body: "Used solely when you turn on Theft Mode or refresh your last known location. We never track in the background.",
  },
  {
    icon: "message-square",
    title: "SMS / notifications",
    body: "Permission-based and opt-in only. The app never reads SMS automatically. The demo lets you paste text manually so URLs can be extracted.",
  },
  {
    icon: "database",
    title: "Minimum data only",
    body: "We store your profile, the URLs of scanned links, and your alert history — locally on this device. No analytics, no third parties.",
  },
  {
    icon: "eye-off",
    title: "No secret monitoring",
    body: "ShieldX does not access contacts, camera, microphone, or your message body. Everything you see is initiated by you.",
  },
  {
    icon: "book",
    title: "Academic CEH demo",
    body: "This app is built as a Certified Ethical Hacker academic project to demonstrate consent-based security tooling.",
  },
];

export default function PermissionsScreen() {
  const colors = useColors();
  const { permissions, requestLocationPermission } = useShieldx();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: "Privacy & Permissions",
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.foreground,
          headerTitleStyle: { fontFamily: "Inter_600SemiBold" },
        }}
      />
      <ScreenContainer withTabBar={false}>
        <View
          style={[
            styles.hero,
            {
              backgroundColor: colors.primary + "14",
              borderColor: colors.primary + "44",
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="shield" size={26} color={colors.primary} />
          <Text style={[styles.heroTitle, { color: colors.foreground }]}>
            Your privacy is the priority
          </Text>
          <Text style={[styles.heroBody, { color: colors.mutedForeground }]}>
            ShieldX is permission-based by design. Below is exactly what we
            access and why.
          </Text>
        </View>

        <View style={{ gap: 12 }}>
          {ITEMS.map((it) => (
            <SectionCard key={it.title}>
              <View style={styles.row}>
                <View
                  style={[
                    styles.iconWrap,
                    { backgroundColor: colors.primary + "22" },
                  ]}
                >
                  <Feather name={it.icon} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: colors.foreground }]}>
                    {it.title}
                  </Text>
                  <Text style={[styles.body, { color: colors.mutedForeground }]}>
                    {it.body}
                  </Text>
                </View>
              </View>
            </SectionCard>
          ))}
        </View>

        <SectionCard
          title="Location permission"
          subtitle={
            permissions.location === "granted"
              ? "Status: granted ✅"
              : "Status: not granted yet"
          }
        >
          <PrimaryButton
            label={
              permissions.location === "granted"
                ? "Permission already granted"
                : "Request location permission"
            }
            icon="map-pin"
            disabled={permissions.location === "granted"}
            onPress={async () => {
              await requestLocationPermission();
            }}
          />
        </SectionCard>
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    padding: 20,
    borderWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  heroBody: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
    lineHeight: 18,
  },
});
