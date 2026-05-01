import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { AlertCard } from "@/components/AlertCard";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { PrimaryButton } from "@/components/PrimaryButton";
import { RiskBadge } from "@/components/RiskBadge";
import { ScreenHeader } from "@/components/ScreenHeader";
import { SectionCard } from "@/components/SectionCard";
import { TextField } from "@/components/TextField";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";
import type { ScanResult } from "@/utils/fraudDetector";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function FraudScannerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { scanUrl, fraudHistory } = useShieldx();

  const [url, setUrl] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);

  const onScan = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    const r = scanUrl(trimmed, "fraud-link");
    setResult(r);
  };

  const recent = fraudHistory.slice(0, 6);

  const accent =
    result?.level === "dangerous"
      ? colors.destructive
      : result?.level === "suspicious"
        ? colors.warning
        : colors.success;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{
          paddingTop: isWeb ? 67 : insets.top + 8,
          paddingBottom: isWeb ? 100 : insets.bottom + 90,
          paddingHorizontal: 18,
        }}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
      >
        <ScreenHeader
          title="Link Scanner"
          subtitle="Paste a URL to check for phishing and fraud signals"
        />

        <SectionCard>
          <TextField
            label="URL to scan"
            icon="link"
            placeholder="https://example.com/login"
            autoCapitalize="none"
            keyboardType="url"
            value={url}
            onChangeText={setUrl}
          />
          <PrimaryButton
            label="Analyze Link"
            icon="search"
            onPress={onScan}
            disabled={!url.trim()}
          />
        </SectionCard>

        {result ? (
          <SectionCard title="Scan result">
            <View style={styles.resultHead}>
              <RiskBadge level={result.level} score={result.score} size="md" />
              <Text style={[styles.resultUrl, { color: colors.primary }]} numberOfLines={1}>
                {result.url}
              </Text>
            </View>

            <View
              style={[
                styles.scoreBar,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.scoreFill,
                  {
                    width: `${result.score}%`,
                    backgroundColor: accent,
                  },
                ]}
              />
            </View>
            <View style={styles.scoreRow}>
              <Text style={[styles.scoreText, { color: colors.mutedForeground }]}>
                Risk score
              </Text>
              <Text style={[styles.scoreVal, { color: accent }]}>
                {result.score}/100
              </Text>
            </View>

            <View style={{ gap: 8, marginTop: 4 }}>
              {result.reasons.map((r, i) => (
                <View key={i} style={styles.reason}>
                  <Feather
                    name={
                      result.level === "safe" ? "check-circle" : "alert-circle"
                    }
                    size={14}
                    color={accent}
                  />
                  <Text style={[styles.reasonText, { color: colors.foreground }]}>
                    {r}
                  </Text>
                </View>
              ))}
            </View>
          </SectionCard>
        ) : null}

        <SectionCard
          title="Recent scans"
          subtitle={recent.length === 0 ? "No scans yet" : undefined}
        >
          {recent.length === 0 ? (
            <View style={styles.empty}>
              <Feather name="search" size={28} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Scan a link above to start building your history
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {recent.map((a) => (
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
  resultHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  resultUrl: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  scoreBar: {
    height: 8,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
  },
  scoreFill: {
    height: "100%",
  },
  scoreRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scoreText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  scoreVal: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  reason: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  reasonText: {
    flex: 1,
    fontSize: 13,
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
    paddingHorizontal: 16,
  },
});
