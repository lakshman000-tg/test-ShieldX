import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Easing,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenContainer } from "@/components/ScreenContainer";
import { SectionCard } from "@/components/SectionCard";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";
import { formatTimestamp } from "@/utils/format";

export default function LowBatteryScreen() {
  const colors = useColors();
  const { lastLocation, refreshLocation, recordDemo } = useShieldx();

  const [battery, setBattery] = useState(12);
  const [autoCapture, setAutoCapture] = useState(true);
  const [busy, setBusy] = useState(false);
  const [lastFlush, setLastFlush] = useState<number | null>(null);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [pulse]);

  useEffect(() => {
    if (autoCapture && battery <= 15) {
      void runCapture(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runCapture = async (silent = false) => {
    setBusy(true);
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {}
    const loc = await refreshLocation();
    setBusy(false);
    setLastFlush(Date.now());
    await recordDemo(
      "Low battery — last ping saved",
      loc
        ? `Battery at ${battery}%. Coordinates ${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)} flushed before shutdown.`
        : `Battery at ${battery}%. No location available — make sure the location permission is granted.`,
      "suspicious",
    );
    if (!silent) {
      Alert.alert(
        "Last location flushed",
        loc
          ? "Saved to alert history. If the phone shuts down, this will be the last known position."
          : "Could not capture coordinates. Permission may be missing.",
      );
    }
  };

  const drain = () => setBattery((b) => Math.max(1, b - 3));
  const charge = () => setBattery((b) => Math.min(100, b + 10));

  const tone =
    battery <= 10
      ? colors.destructive
      : battery <= 20
        ? colors.warning
        : colors.success;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen
        options={{
          title: "Low Battery Tracker",
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.foreground,
          headerTitleStyle: { fontFamily: "Inter_600SemiBold" },
        }}
      />
      <ScreenContainer withTabBar={false}>
        <View
          style={[
            styles.batteryHero,
            {
              backgroundColor: colors.card,
              borderColor: tone + "55",
              borderRadius: colors.radius + 4,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.glow,
              {
                backgroundColor: tone,
                opacity: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.15, 0.4],
                }),
              },
            ]}
          />
          <View style={styles.batteryShell}>
            <View
              style={[
                styles.batteryBody,
                { borderColor: tone + "88" },
              ]}
            >
              <View
                style={[
                  styles.batteryFill,
                  {
                    width: `${Math.max(4, battery)}%`,
                    backgroundColor: tone,
                  },
                ]}
              />
            </View>
            <View
              style={[styles.batteryCap, { backgroundColor: tone + "88" }]}
            />
          </View>
          <Text style={[styles.batteryText, { color: tone }]}>{battery}%</Text>
          <Text
            style={[styles.batteryHint, { color: colors.mutedForeground }]}
          >
            {battery <= 15
              ? "Critical — ShieldX will save your last location before shutdown"
              : "Battery looks healthy"}
          </Text>
        </View>

        <SectionCard
          title="Battery saver tracking"
          subtitle="Captures coordinates automatically when battery drops below 15%."
        >
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Feather name="zap" size={16} color={colors.primary} />
              <Text style={[styles.rowText, { color: colors.foreground }]}>
                Auto-capture below 15%
              </Text>
            </View>
            <Switch
              value={autoCapture}
              onValueChange={setAutoCapture}
              trackColor={{
                false: colors.border,
                true: colors.primary + "88",
              }}
              thumbColor={autoCapture ? colors.primary : colors.mutedForeground}
            />
          </View>

          <PrimaryButton
            label="Capture & flush now"
            icon="save"
            onPress={() => runCapture(false)}
            loading={busy}
          />
          {lastFlush ? (
            <Text style={[styles.flushText, { color: colors.mutedForeground }]}>
              Last flush {formatTimestamp(lastFlush)}
              {lastLocation
                ? ` · ${lastLocation.latitude.toFixed(4)}, ${lastLocation.longitude.toFixed(4)}`
                : ""}
            </Text>
          ) : null}
        </SectionCard>

        <SectionCard title="Simulate battery">
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                label="Drain -3%"
                icon="battery"
                variant="secondary"
                onPress={drain}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                label="Charge +10%"
                icon="zap"
                variant="secondary"
                onPress={charge}
              />
            </View>
          </View>
          <Text style={[styles.note, { color: colors.mutedForeground }]}>
            Manual controls let you demonstrate the workflow without waiting
            for a real battery drop.
          </Text>
        </SectionCard>
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  batteryHero: {
    alignItems: "center",
    paddingVertical: 32,
    borderWidth: 1,
    marginBottom: 16,
    overflow: "hidden",
    gap: 12,
  },
  glow: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -60,
  },
  batteryShell: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  batteryBody: {
    width: 160,
    height: 70,
    borderRadius: 14,
    borderWidth: 3,
    padding: 4,
    overflow: "hidden",
    justifyContent: "center",
  },
  batteryFill: {
    height: "100%",
    borderRadius: 8,
  },
  batteryCap: {
    width: 8,
    height: 28,
    borderRadius: 3,
    marginLeft: 4,
  },
  batteryText: {
    fontSize: 36,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  batteryHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 24,
    lineHeight: 18,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rowText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  flushText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
  note: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
