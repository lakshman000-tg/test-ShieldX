import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ScreenContainer } from "@/components/ScreenContainer";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";
import { formatTimestamp } from "@/utils/format";

export default function DashboardScreen() {
  const colors = useColors();
  const router = useRouter();
  const {
    user,
    theftMode,
    lastLocation,
    totalAlerts,
    alerts,
    fraudHistory,
  } = useShieldx();

  const dangerousCount = fraudHistory.filter(
    (a) => a.severity === "dangerous",
  ).length;
  const fraudScansCount = fraudHistory.length;
  const lastSync =
    alerts.length > 0 ? formatTimestamp(alerts[0]!.timestamp) : "—";

  const displayName = (user?.name?.split(" ")[0] ?? "User").toUpperCase();

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.welcome, { color: colors.mutedForeground }]}>
            Welcome back
          </Text>
          <Text style={[styles.name, { color: colors.foreground }]}>
            {displayName}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/(tabs)/profile")}
          style={({ pressed }) => [
            styles.gearBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Feather name="settings" size={18} color={colors.foreground} />
        </Pressable>
      </View>

      <Pressable onPress={() => router.push("/(tabs)/theft")}>
        <LinearGradient
          colors={
            theftMode
              ? [colors.primary + "33", colors.primary + "10"]
              : [colors.card, colors.card]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.theftCard,
            {
              borderColor: theftMode ? colors.primary + "88" : colors.border,
              borderRadius: colors.radius + 4,
            },
          ]}
        >
          <View
            style={[
              styles.theftIcon,
              {
                backgroundColor: colors.primary,
                borderRadius: 14,
              },
            ]}
          >
            <Feather name="shield" size={22} color={colors.primaryForeground} />
          </View>

          <View style={{ flex: 1 }}>
            <View style={styles.theftHeadRow}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.theftEyebrow,
                    { color: colors.mutedForeground },
                  ]}
                >
                  THEFT MODE
                </Text>
                <Text
                  style={[
                    styles.theftStatus,
                    {
                      color: theftMode ? colors.primary : colors.foreground,
                    },
                  ]}
                >
                  {theftMode ? "Active" : "Inactive"}
                </Text>
              </View>
              <Pressable
                onPress={() => router.push("/(tabs)/theft")}
                style={({ pressed }) => [
                  styles.managePill,
                  {
                    backgroundColor: colors.primary,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.manageText,
                    { color: colors.primaryForeground },
                  ]}
                >
                  Manage
                </Text>
              </Pressable>
            </View>
            <Text
              style={[styles.theftHint, { color: colors.mutedForeground }]}
            >
              {theftMode
                ? "Location tracking is engaged. Alerts will be issued if your device is moved."
                : "Activate to start capturing your last known location for recovery."}
            </Text>
          </View>
        </LinearGradient>
      </Pressable>

      <View style={styles.grid}>
        <BigStat
          icon="bell"
          tone={colors.warning}
          label="Total alerts"
          value={String(totalAlerts)}
          onPress={() => router.push("/(tabs)/alerts")}
        />
        <BigStat
          icon="link"
          tone={colors.primary}
          label="Fraud scans"
          value={String(fraudScansCount)}
          onPress={() => router.push("/(tabs)/fraud")}
        />
      </View>
      <View style={styles.grid}>
        <BigStat
          icon="alert-triangle"
          tone={colors.destructive}
          label="Dangerous links"
          value={String(dangerousCount)}
          onPress={() => router.push("/(tabs)/fraud")}
        />
        <BigStat
          icon="clock"
          tone={colors.success}
          label="Last sync"
          value={lastSync}
          onPress={() => router.push("/(tabs)/alerts")}
        />
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Last known location
      </Text>
      <Pressable
        onPress={() => router.push("/(tabs)/theft")}
        style={({ pressed }) => [
          styles.locationCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius + 2,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.locationIconWrap,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="map-pin" size={22} color={colors.primary} />
        </View>
        {lastLocation ? (
          <>
            <Text
              style={[styles.locationTitle, { color: colors.foreground }]}
            >
              {lastLocation.latitude.toFixed(5)},{" "}
              {lastLocation.longitude.toFixed(5)}
            </Text>
            <Text
              style={[styles.locationHint, { color: colors.mutedForeground }]}
            >
              Captured {formatTimestamp(lastLocation.timestamp)} · Tap to view in
              the Theft tab.
            </Text>
          </>
        ) : (
          <>
            <Text
              style={[styles.locationTitle, { color: colors.foreground }]}
            >
              No location captured yet
            </Text>
            <Text
              style={[styles.locationHint, { color: colors.mutedForeground }]}
            >
              Enable theft mode or tap Refresh in the Theft tab to record your
              current location.
            </Text>
          </>
        )}
      </Pressable>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Emergency contact
      </Text>
      <Pressable
        onPress={() => router.push("/(tabs)/profile")}
        style={({ pressed }) => [
          styles.contactCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: colors.radius + 2,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.contactIconWrap,
            { backgroundColor: colors.destructive + "22" },
          ]}
        >
          <Feather name="phone-call" size={20} color={colors.destructive} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.contactName, { color: colors.foreground }]}>
            {user?.emergencyName || "Not set"}
          </Text>
          <Text
            style={[styles.contactPhone, { color: colors.mutedForeground }]}
          >
            {user?.emergencyPhone || "Add a contact in your profile"}
          </Text>
        </View>
        <View
          style={[
            styles.editBtn,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
        >
          <Feather name="edit-2" size={14} color={colors.primary} />
        </View>
      </Pressable>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Quick actions
      </Text>
      <View style={styles.grid}>
        <ActionTile
          icon="shield"
          label="Theft mode"
          onPress={() => router.push("/(tabs)/theft")}
        />
        <ActionTile
          icon="link"
          label="Scan link"
          onPress={() => router.push("/(tabs)/fraud")}
        />
      </View>
      <View style={styles.grid}>
        <ActionTile
          icon="zap"
          label="Demos"
          onPress={() => router.push("/demo-lab")}
        />
        <ActionTile
          icon="bell"
          label="History"
          onPress={() => router.push("/(tabs)/alerts")}
        />
      </View>
    </ScreenContainer>
  );
}

function BigStat({
  icon,
  label,
  value,
  tone,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  tone: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.bigStat,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius + 2,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.bigStatIcon,
          { backgroundColor: tone + "22", borderColor: tone + "55" },
        ]}
      >
        <Feather name={icon} size={18} color={tone} />
      </View>
      <Text
        style={[styles.bigStatValue, { color: colors.foreground }]}
        numberOfLines={1}
      >
        {value}
      </Text>
      <Text
        style={[styles.bigStatLabel, { color: colors.mutedForeground }]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function ActionTile({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionTile,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius + 2,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.actionIcon,
          {
            backgroundColor: colors.primary + "1f",
            borderColor: colors.primary + "44",
          },
        ]}
      >
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={[styles.actionLabel, { color: colors.foreground }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  welcome: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.4,
  },
  name: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.5,
    marginTop: 4,
  },
  gearBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  theftCard: {
    flexDirection: "row",
    gap: 14,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  theftIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  theftHeadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  theftEyebrow: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
  },
  theftStatus: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    marginTop: 2,
  },
  managePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  manageText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.4,
  },
  theftHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  grid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  bigStat: {
    flex: 1,
    padding: 14,
    borderWidth: 1,
    gap: 10,
    minHeight: 110,
  },
  bigStatIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  bigStatValue: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  bigStatLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    marginTop: 16,
    marginBottom: 10,
  },
  locationCard: {
    padding: 22,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
  },
  locationIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  locationTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  locationHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 8,
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderWidth: 1,
  },
  contactIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  contactName: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  contactPhone: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTile: {
    flex: 1,
    padding: 16,
    borderWidth: 1,
    gap: 12,
    minHeight: 92,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
