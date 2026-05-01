import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  size?: number;
  showText?: boolean;
  subtitle?: string;
}

export function Logo({ size = 84, showText = true, subtitle }: Props) {
  const colors = useColors();
  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.shieldOuter,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.primary + "1f",
            borderColor: colors.primary + "55",
          },
        ]}
      >
        <View
          style={[
            styles.shieldInner,
            {
              width: size * 0.65,
              height: size * 0.65,
              borderRadius: (size * 0.65) / 2,
              backgroundColor: colors.primary + "33",
            },
          ]}
        >
          <Feather name="shield" size={size * 0.36} color={colors.primary} />
        </View>
      </View>
      {showText ? (
        <View style={styles.textWrap}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Shield<Text style={{ color: colors.primary }}>X</Text>
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: 16,
  },
  shieldOuter: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  shieldInner: {
    alignItems: "center",
    justifyContent: "center",
  },
  textWrap: {
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    paddingHorizontal: 24,
  },
});
