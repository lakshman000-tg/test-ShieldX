import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import type { RiskLevel } from "@/utils/fraudDetector";

interface Props {
  level: RiskLevel | "info";
  score?: number;
  size?: "sm" | "md";
}

export function RiskBadge({ level, score, size = "sm" }: Props) {
  const colors = useColors();
  const tone =
    level === "dangerous"
      ? colors.destructive
      : level === "suspicious"
        ? colors.warning
        : level === "safe"
          ? colors.success
          : colors.primary;

  const label =
    level === "info"
      ? "INFO"
      : level === "safe"
        ? "SAFE"
        : level === "suspicious"
          ? "SUSPICIOUS"
          : "DANGEROUS";

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: tone + "22",
          borderColor: tone + "55",
          paddingHorizontal: size === "md" ? 12 : 8,
          paddingVertical: size === "md" ? 6 : 4,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: tone }]} />
      <Text
        style={[
          styles.text,
          { color: tone, fontSize: size === "md" ? 12 : 10 },
        ]}
      >
        {label}
        {typeof score === "number" ? ` · ${score}` : ""}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.6,
  },
});
