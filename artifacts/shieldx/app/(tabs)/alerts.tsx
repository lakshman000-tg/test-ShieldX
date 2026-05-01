import { Feather } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  Alert as RNAlert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { AlertCard } from "@/components/AlertCard";
import { ScreenContainer } from "@/components/ScreenContainer";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";

type Filter = "all" | "safe" | "suspicious" | "dangerous" | "location";

const FILTERS: { id: Filter; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { id: "all", label: "All", icon: "list" },
  { id: "dangerous", label: "Dangerous", icon: "alert-octagon" },
  { id: "suspicious", label: "Suspicious", icon: "alert-triangle" },
  { id: "safe", label: "Safe", icon: "check-circle" },
  { id: "location", label: "Location", icon: "map-pin" },
];

export default function AlertsScreen() {
  const colors = useColors();
  const { alerts, clearHistory } = useShieldx();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return alerts;
    if (filter === "location") {
      return alerts.filter((a) => a.category === "location");
    }
    return alerts.filter((a) => a.severity === filter);
  }, [alerts, filter]);

  const onClear = () => {
    if (alerts.length === 0) return;
    RNAlert.alert(
      "Clear all alerts?",
      "This removes every entry in your alert history.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            void clearHistory();
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Alert History"
        subtitle={`${alerts.length} total event${alerts.length === 1 ? "" : "s"} recorded`}
        right={
          <Pressable
            onPress={onClear}
            style={({ pressed }) => [
              styles.clearBtn,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: alerts.length === 0 ? 0.4 : pressed ? 0.7 : 1,
              },
            ]}
          >
            <Feather name="trash-2" size={14} color={colors.destructive} />
          </Pressable>
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <Pressable
              key={f.id}
              onPress={() => setFilter(f.id)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.card,
                  borderColor: active ? colors.primary : colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather
                name={f.icon}
                size={13}
                color={active ? colors.primaryForeground : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.chipText,
                  {
                    color: active
                      ? colors.primaryForeground
                      : colors.foreground,
                  },
                ]}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ gap: 10, marginTop: 14 }}>
        {filtered.length === 0 ? (
          <View
            style={[
              styles.empty,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Feather name="bell-off" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No alerts in this filter
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Use ShieldX features and your activity will appear here.
            </Text>
          </View>
        ) : (
          filtered.map((a) => <AlertCard key={a.id} alert={a} />)
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  clearBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  filters: {
    gap: 8,
    paddingVertical: 4,
    paddingRight: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  chipText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  empty: {
    paddingVertical: 36,
    paddingHorizontal: 24,
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 18,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  emptyText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
