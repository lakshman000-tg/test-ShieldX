import { Feather } from "@expo/vector-icons";
import { Stack } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/ScreenContainer";
import { SectionCard } from "@/components/SectionCard";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";

interface Step {
  id: string;
  title: string;
  body: string;
}

interface Group {
  id: string;
  title: string;
  icon: keyof typeof Feather.glyphMap;
  tone: "primary" | "warning" | "danger" | "success";
  steps: Step[];
}

const GROUPS: Group[] = [
  {
    id: "stolen",
    title: "If your phone is lost or stolen",
    icon: "alert-octagon",
    tone: "danger",
    steps: [
      {
        id: "s1",
        title: "Open ShieldX on a friend's device",
        body: "Sign in and check the last known location captured by Theft Mode.",
      },
      {
        id: "s2",
        title: "Call your carrier and suspend the SIM",
        body: "Stops a thief from making calls, draining data, or receiving OTPs.",
      },
      {
        id: "s3",
        title: "Lock the device remotely",
        body: "Use Google Find My Device (Android) or iCloud Find My (iOS) to lock and display a contact message.",
      },
      {
        id: "s4",
        title: "Change critical passwords",
        body: "Email, banking, and social accounts first. Sign out everywhere from the security settings.",
      },
      {
        id: "s5",
        title: "File a police report with the IMEI",
        body: "Provide the device IMEI (settings > About) so the device can be flagged in the national database.",
      },
    ],
  },
  {
    id: "fraud",
    title: "If you receive a suspicious link",
    icon: "link",
    tone: "warning",
    steps: [
      {
        id: "f1",
        title: "Do not tap the link",
        body: "Long-press to copy the URL and paste it into the ShieldX scanner instead.",
      },
      {
        id: "f2",
        title: "Verify the sender out-of-band",
        body: "Call the official number from the back of your card or the bank's website — never use the number in the message.",
      },
      {
        id: "f3",
        title: "Block and report the sender",
        body: "Forward SMS phishing to your local cybercrime helpline so others can be warned.",
      },
      {
        id: "f4",
        title: "If you tapped the link, act fast",
        body: "Disconnect from the network, change passwords, run a malware scan, and notify your bank.",
      },
    ],
  },
  {
    id: "after",
    title: "After the incident",
    icon: "check-circle",
    tone: "success",
    steps: [
      {
        id: "a1",
        title: "Re-enable two-factor authentication",
        body: "On all important accounts using an authenticator app, not SMS.",
      },
      {
        id: "a2",
        title: "Review banking statements weekly",
        body: "Look for small test transactions for the next 60 days.",
      },
      {
        id: "a3",
        title: "Update your emergency contact in ShieldX",
        body: "Go to Profile and confirm the contact who would be alerted next time.",
      },
    ],
  },
];

export default function InstructionsScreen() {
  const colors = useColors();
  const { recordDemo } = useShieldx();
  const [done, setDone] = useState<Record<string, boolean>>({});

  const toggle = async (id: string) => {
    setDone((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      const completedCount = Object.values(next).filter(Boolean).length;
      if (next[id] && completedCount % 3 === 0) {
        void recordDemo(
          "Response checklist progress",
          `${completedCount} step${completedCount === 1 ? "" : "s"} marked complete in the response guide.`,
          "info",
        );
      }
      return next;
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: "Response Guide",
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
              borderRadius: colors.radius + 2,
            },
          ]}
        >
          <Feather name="book-open" size={22} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroTitle, { color: colors.foreground }]}>
              What to do, step by step
            </Text>
            <Text style={[styles.heroBody, { color: colors.mutedForeground }]}>
              Tap a step to mark it done. Progress is kept on this device.
            </Text>
          </View>
        </View>

        <View style={{ gap: 16 }}>
          {GROUPS.map((g) => {
            const tone =
              g.tone === "danger"
                ? colors.destructive
                : g.tone === "warning"
                  ? colors.warning
                  : g.tone === "success"
                    ? colors.success
                    : colors.primary;
            return (
              <SectionCard
                key={g.id}
                title={g.title}
                right={<Feather name={g.icon} size={18} color={tone} />}
              >
                <View style={{ gap: 10 }}>
                  {g.steps.map((s, i) => {
                    const isDone = !!done[s.id];
                    return (
                      <Pressable
                        key={s.id}
                        onPress={() => toggle(s.id)}
                        style={({ pressed }) => [
                          styles.step,
                          {
                            backgroundColor: colors.background,
                            borderColor: isDone
                              ? tone + "55"
                              : colors.border,
                            borderRadius: colors.radius - 4,
                            opacity: pressed ? 0.85 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            {
                              backgroundColor: isDone
                                ? tone
                                : colors.background,
                              borderColor: isDone ? tone : colors.border,
                            },
                          ]}
                        >
                          {isDone ? (
                            <Feather name="check" size={12} color="#000" />
                          ) : (
                            <Text
                              style={[
                                styles.stepNumber,
                                { color: colors.mutedForeground },
                              ]}
                            >
                              {i + 1}
                            </Text>
                          )}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.stepTitle,
                              {
                                color: colors.foreground,
                                textDecorationLine: isDone
                                  ? "line-through"
                                  : "none",
                                opacity: isDone ? 0.7 : 1,
                              },
                            ]}
                          >
                            {s.title}
                          </Text>
                          <Text
                            style={[
                              styles.stepBody,
                              { color: colors.mutedForeground },
                            ]}
                          >
                            {s.body}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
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
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 16,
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
  step: {
    flexDirection: "row",
    gap: 12,
    padding: 12,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumber: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  stepTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  stepBody: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 4,
    lineHeight: 18,
  },
});
