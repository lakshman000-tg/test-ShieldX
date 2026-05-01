import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  hint?: string;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger";
  onPress?: () => void;
  span?: 1 | 2;
}

export function StatCard({
  icon,
  label,
  value,
  hint,
  tone = "neutral",
  onPress,
  span = 1,
}: Props) {
  const colors = useColors();
  const accent =
    tone === "primary"
      ? colors.primary
      : tone === "success"
        ? colors.success
        : tone === "warning"
          ? colors.warning
          : tone === "danger"
            ? colors.destructive
            : colors.mutedForeground;

  const Wrapper: React.ComponentType<any> = onPress ? Pressable : View;

  return (
    <Wrapper
      onPress={onPress}
      style={({ pressed }: { pressed?: boolean } = {}) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
          flex: span,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: accent + "22", borderRadius: 12 },
        ]}
      >
        <Feather name={icon} size={18} color={accent} />
      </View>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.value, { color: colors.foreground }]} numberOfLines={1}>
        {value}
      </Text>
      {hint ? (
        <Text style={[styles.hint, { color: colors.mutedForeground }]} numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderWidth: 1,
    gap: 6,
    minHeight: 120,
  },
  iconWrap: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  value: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  hint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
