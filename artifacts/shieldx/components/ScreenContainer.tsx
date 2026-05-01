import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
  withTabBar?: boolean;
}

export function ScreenContainer({
  children,
  scroll = true,
  contentStyle,
  withTabBar = true,
}: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const topPad = isWeb ? Math.max(insets.top, 67) : insets.top + 8;
  const bottomPad = withTabBar
    ? (isWeb ? 100 : insets.bottom + 90)
    : isWeb
      ? 34
      : insets.bottom + 16;

  const padding = {
    paddingTop: topPad,
    paddingBottom: bottomPad,
    paddingHorizontal: 18,
  };

  if (!scroll) {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <View style={[padding, contentStyle]}>{children}</View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: colors.background }]}
      contentContainerStyle={[padding, contentStyle]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
