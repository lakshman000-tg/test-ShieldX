import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { RiskBadge } from "@/components/RiskBadge";
import { useColors } from "@/hooks/useColors";
import type { AlertItem } from "@/hooks/useShieldx";
import { formatTimestamp } from "@/utils/format";

const ICON_BY_CATEGORY: Record<AlertItem["category"], keyof typeof Feather.glyphMap> = {
  location: "map-pin",
  "theft-mode": "shield",
  "fraud-link": "link",
  "sms-scan": "message-square",
  demo: "zap",
};

export function AlertCard({ alert }: { alert: AlertItem }) {
  const colors = useColors();
  const icon = ICON_BY_CATEGORY[alert.category] ?? "alert-circle";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.left}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: colors.primary + "22" },
            ]}
          >
            <Feather name={icon} size={16} color={colors.primary} />
          </View>
          <View style={styles.titleWrap}>
            <Text
              style={[styles.title, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {alert.title}
            </Text>
            <Text style={[styles.time, { color: colors.mutedForeground }]}>
              {formatTimestamp(alert.timestamp)}
              {alert.source ? ` · ${alert.source}` : ""}
            </Text>
          </View>
        </View>
        <RiskBadge level={alert.severity} score={alert.score} />
      </View>
      <Text
        style={[styles.detail, { color: colors.mutedForeground }]}
        numberOfLines={3}
      >
        {alert.detail}
      </Text>
      {alert.url ? (
        <Text
          style={[styles.url, { color: colors.primary }]}
          numberOfLines={1}
        >
          {alert.url}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  time: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  detail: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  url: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
});
