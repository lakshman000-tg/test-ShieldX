import { Feather } from "@expo/vector-icons";
import { Stack } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AlertCard } from "@/components/AlertCard";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { PrimaryButton } from "@/components/PrimaryButton";
import { RiskBadge } from "@/components/RiskBadge";
import { SectionCard } from "@/components/SectionCard";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";
import type { ScanResult } from "@/utils/fraudDetector";

const SAMPLE = `URGENT: Your bank account is locked. Verify now at https://secure-bank-login.example.com/verify?id=999 to avoid suspension.`;

export default function SmsScanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { scanSmsText, smsHistory } = useShieldx();
  const [text, setText] = useState("");
  const [results, setResults] = useState<ScanResult[]>([]);

  const onScan = () => {
    const r = scanSmsText(text);
    setResults(r);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: "SMS / Notification Scan",
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.foreground,
          headerTitleStyle: { fontFamily: "Inter_600SemiBold" },
        }}
      />
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{
          padding: 18,
          paddingBottom: isWeb ? 80 : insets.bottom + 60,
          gap: 18,
        }}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
      >
        <View
          style={[
            styles.banner,
            {
              backgroundColor: colors.primary + "14",
              borderColor: colors.primary + "44",
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="lock" size={18} color={colors.primary} />
          <Text style={[styles.bannerText, { color: colors.foreground }]}>
            Permission-based demo. Paste an SMS or notification text below; we
            extract URLs only — never the message body.
          </Text>
        </View>

        <SectionCard title="Paste message text">
          <View
            style={[
              styles.textareaWrap,
              {
                backgroundColor: colors.input,
                borderColor: colors.border,
                borderRadius: colors.radius - 4,
              },
            ]}
          >
            <TextInput
              value={text}
              onChangeText={setText}
              multiline
              placeholder={SAMPLE}
              placeholderTextColor={colors.mutedForeground}
              style={[styles.textarea, { color: colors.foreground }]}
            />
          </View>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <PrimaryButton
              label="Use sample"
              icon="file-text"
              variant="ghost"
              fullWidth={false}
              onPress={() => setText(SAMPLE)}
            />
            <View style={{ flex: 1 }}>
              <PrimaryButton
                label="Extract & Scan URLs"
                icon="search"
                onPress={onScan}
                disabled={!text.trim()}
              />
            </View>
          </View>
        </SectionCard>

        {results.length > 0 ? (
          <SectionCard
            title={`Found ${results.length} link${results.length === 1 ? "" : "s"}`}
          >
            <View style={{ gap: 10 }}>
              {results.map((r, i) => (
                <View
                  key={i}
                  style={[
                    styles.resultBox,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      borderRadius: colors.radius - 4,
                    },
                  ]}
                >
                  <View style={styles.resultHead}>
                    <RiskBadge level={r.level} score={r.score} />
                    <Text
                      style={[styles.url, { color: colors.primary }]}
                      numberOfLines={1}
                    >
                      {r.url}
                    </Text>
                  </View>
                  <Text style={[styles.reason, { color: colors.mutedForeground }]}>
                    {r.reasons[0]}
                  </Text>
                </View>
              ))}
            </View>
          </SectionCard>
        ) : null}

        {results.length === 0 && text.trim().length > 0 ? (
          <View
            style={[
              styles.note,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Feather name="info" size={14} color={colors.mutedForeground} />
            <Text style={[styles.noteText, { color: colors.mutedForeground }]}>
              No URLs detected in the text yet. Tap "Extract & Scan URLs" to run
              the analysis.
            </Text>
          </View>
        ) : null}

        <SectionCard
          title="History"
          subtitle={smsHistory.length === 0 ? "Nothing scanned yet" : undefined}
        >
          {smsHistory.length === 0 ? (
            <View style={styles.empty}>
              <Feather
                name="message-square"
                size={28}
                color={colors.mutedForeground}
              />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Past SMS scans will appear here.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {smsHistory.slice(0, 6).map((a) => (
                <AlertCard key={a.id} alert={a} />
              ))}
            </View>
          )}
        </SectionCard>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderWidth: 1,
  },
  bannerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    lineHeight: 18,
  },
  textareaWrap: {
    borderWidth: 1,
    padding: 12,
    minHeight: 120,
  },
  textarea: {
    minHeight: 100,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlignVertical: "top",
  },
  resultBox: {
    padding: 12,
    borderWidth: 1,
    gap: 6,
  },
  resultHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  url: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  reason: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  note: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  empty: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  emptyText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
