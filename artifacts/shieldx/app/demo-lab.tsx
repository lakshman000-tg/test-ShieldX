import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/ScreenContainer";
import { SectionCard } from "@/components/SectionCard";
import { useColors } from "@/hooks/useColors";
import { useShieldx, type AlertSeverity } from "@/hooks/useShieldx";

interface Demo {
  id: string;
  icon: keyof typeof Feather.glyphMap;
  title: string;
  body: string;
  cta: string;
  // either route to a real screen
  route?: string;
  // or just log a demo alert
  alertTitle?: string;
  alertDetail?: string;
  severity?: AlertSeverity;
}

const DEMOS: Demo[] = [
  {
    id: "fake-off",
    icon: "power",
    title: "Fake switch-off screen",
    body: "Show a decoy power-off menu to fool a thief while ShieldX silently captures the last known location.",
    cta: "Open simulator",
    route: "/fake-switchoff",
  },
  {
    id: "instructions",
    icon: "book-open",
    title: "Instructions alert",
    body: "Step-by-step playbook for what to do when your phone is lost, stolen, or you receive a phishing message.",
    cta: "View checklist",
    route: "/instructions",
  },
  {
    id: "low-battery",
    icon: "battery-charging",
    title: "Low battery tracker",
    body: "Watches battery level and flushes the last known coordinates before the device shuts down.",
    cta: "Open tracker",
    route: "/low-battery",
  },
  {
    id: "intruder",
    icon: "user-x",
    title: "Intruder alert",
    body: "Logs an unauthorized unlock attempt to history (camera capture is disabled in this academic demo).",
    cta: "Run simulation",
    alertTitle: "Intruder attempt detected",
    alertDetail:
      "An unauthorized unlock attempt was simulated. Snapshot capture skipped (camera disabled).",
    severity: "dangerous",
  },
  {
    id: "wrong-pin",
    icon: "key",
    title: "Wrong PIN attempt",
    body: "After three incorrect PIN entries, ShieldX raises a high-severity alert and pings the emergency contact.",
    cta: "Run simulation",
    alertTitle: "Multiple wrong PIN attempts",
    alertDetail:
      "3 wrong PIN attempts simulated. Emergency notification recorded.",
    severity: "dangerous",
  },
];

export default function DemoLabScreen() {
  const colors = useColors();
  const router = useRouter();
  const { recordDemo } = useShieldx();
  const [last, setLast] = useState<string | null>(null);

  const onTap = async (d: Demo) => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    if (d.route) {
      router.push(d.route as never);
      return;
    }
    if (d.alertTitle && d.alertDetail) {
      await recordDemo(d.alertTitle, d.alertDetail, d.severity ?? "info");
      setLast(d.id);
      setTimeout(() => setLast(null), 1500);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: "Demo Lab",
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
              backgroundColor: colors.warning + "14",
              borderColor: colors.warning + "55",
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="cpu" size={20} color={colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroTitle, { color: colors.foreground }]}>
              Anti-theft tools & simulations
            </Text>
            <Text style={[styles.heroBody, { color: colors.mutedForeground }]}>
              Interactive features for your CEH demo. Some launch full screens,
              others log a sample alert to your history.
            </Text>
          </View>
        </View>

        <View style={{ gap: 12 }}>
          {DEMOS.map((d) => {
            const fired = last === d.id;
            const tone = d.route ? colors.primary : colors.warning;
            return (
              <SectionCard key={d.id}>
                <View style={styles.row}>
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: tone + "22" },
                    ]}
                  >
                    <Feather name={d.icon} size={18} color={tone} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.title, { color: colors.foreground }]}>
                      {d.title}
                    </Text>
                    <Text
                      style={[styles.body, { color: colors.mutedForeground }]}
                    >
                      {d.body}
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => onTap(d)}
                  style={({ pressed }) => [
                    styles.runBtn,
                    {
                      backgroundColor: fired
                        ? colors.success + "33"
                        : tone + "1f",
                      borderColor: fired ? colors.success + "66" : tone + "55",
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Feather
                    name={
                      fired ? "check" : d.route ? "arrow-right" : "play"
                    }
                    size={14}
                    color={fired ? colors.success : tone}
                  />
                  <Text
                    style={[
                      styles.runText,
                      { color: fired ? colors.success : tone },
                    ]}
                  >
                    {fired ? "Logged" : d.cta}
                  </Text>
                </Pressable>
              </SectionCard>
            );
          })}
        </View>
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 16,
    alignItems: "center",
  },
  heroTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  heroBody: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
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
  runBtn: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 12,
  },
  runText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
});
