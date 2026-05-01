import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenContainer } from "@/components/ScreenContainer";
import { ScreenHeader } from "@/components/ScreenHeader";
import { SectionCard } from "@/components/SectionCard";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";
import { formatCoord, formatTimestamp, googleMapsLink } from "../../utils/format";
import { updateCurrentDeviceLocation } from "../../utils/locationService";

export default function TheftModeScreen() {
  const colors = useColors();
  const {
    theftMode,
    toggleTheftMode,
    lastLocation,
    refreshLocation,
    triggerSos,
    permissions,
    user,
  } = useShieldx();

  const [busy, setBusy] = useState<"toggle" | "refresh" | "sos" | null>(null);

  const onToggle = async () => {
    setBusy("toggle");
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    await toggleTheftMode();
    setBusy(null);
  };

  const onRefresh = async () => {
    setBusy("refresh");

    const loc = await updateCurrentDeviceLocation();

    setBusy(null);

    if (!loc) {
      Alert.alert(
        "Could not get location",
        "Make sure location permission is granted and the device is online.",
      );
    }
  };

  const onSos = async () => {
    setBusy("sos");
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {}
    await triggerSos();
    setBusy(null);
    Alert.alert(
      "Emergency SOS sent",
      user?.emergencyName
        ? `An alert has been logged for ${user.emergencyName} (${user.emergencyPhone}).`
        : "No emergency contact configured. Add one in your profile.",
    );
  };

  const onOpenMaps = async () => {
    if (!lastLocation) return;
    const url = googleMapsLink(lastLocation.latitude, lastLocation.longitude);
    if (Platform.OS === "web") {
      await Linking.openURL(url);
    } else {
      await WebBrowser.openBrowserAsync(url);
    }
  };

  return (
    <ScreenContainer>
      <ScreenHeader
        title="Theft Mode"
        subtitle="Track your last known location if your phone goes missing"
      />

      <SectionCard>
        <View style={styles.toggleRow}>
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: theftMode
                  ? colors.destructive + "22"
                  : colors.primary + "22",
              },
            ]}
          >
            <Feather
              name={theftMode ? "shield-off" : "shield"}
              size={22}
              color={theftMode ? colors.destructive : colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.toggleTitle, { color: colors.foreground }]}>
              {theftMode ? "Theft Mode is active" : "Theft Mode is off"}
            </Text>
            <Text
              style={[styles.toggleHint, { color: colors.mutedForeground }]}
            >
              {theftMode
                ? "We'll keep refreshing your last known location while the app is open."
                : "Turn on to start capturing your location for recovery."}
            </Text>
          </View>
          <Switch
            value={theftMode}
            onValueChange={onToggle}
            disabled={busy === "toggle"}
            trackColor={{
              false: colors.border,
              true: colors.destructive + "88",
            }}
            thumbColor={theftMode ? colors.destructive : colors.mutedForeground}
          />
        </View>

        {permissions.location !== "granted" ? (
          <View
            style={[
              styles.warning,
              {
                backgroundColor: colors.warning + "1a",
                borderColor: colors.warning + "55",
              },
            ]}
          >
            <Feather name="alert-triangle" size={14} color={colors.warning} />
            <Text style={[styles.warningText, { color: colors.warning }]}>
              Location permission is not granted. Tap "Refresh location" to request it.
            </Text>
          </View>
        ) : null}
      </SectionCard>

      <SectionCard
        title="Last known location"
        subtitle={
          lastLocation
            ? `Captured ${formatTimestamp(lastLocation.timestamp)}`
            : "No location captured yet"
        }
      >
        {lastLocation ? (
          <View style={styles.coords}>
            <CoordRow
              label="Latitude"
              value={formatCoord(lastLocation.latitude)}
            />
            <CoordRow
              label="Longitude"
              value={formatCoord(lastLocation.longitude)}
            />
            {typeof lastLocation.accuracy === "number" ? (
              <CoordRow
                label="Accuracy"
                value={`±${Math.round(lastLocation.accuracy)} m`}
              />
            ) : null}
          </View>
        ) : (
          <View style={styles.empty}>
            <Feather name="map-pin" size={28} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No location captured yet. Refresh to begin tracking.
            </Text>
          </View>
        )}

        <View style={{ gap: 10 }}>
          <PrimaryButton
            label="Refresh Location"
            icon="refresh-cw"
            onPress={onRefresh}
            loading={busy === "refresh"}
          />
          <PrimaryButton
            label="Open in Google Maps"
            icon="external-link"
            variant="secondary"
            disabled={!lastLocation}
            onPress={onOpenMaps}
          />
        </View>
      </SectionCard>

      <SectionCard
        title="Emergency SOS"
        subtitle="Logs an alert with your last location to share with your contact"
      >
        <View style={styles.contactRow}>
          <Feather name="phone-call" size={16} color={colors.primary} />
          <Text style={[styles.contactText, { color: colors.foreground }]}>
            {user?.emergencyName || "No contact"} ·{" "}
            <Text style={{ color: colors.mutedForeground }}>
              {user?.emergencyPhone || "—"}
            </Text>
          </Text>
        </View>
        <PrimaryButton
          label="Trigger Emergency SOS"
          icon="alert-octagon"
          variant="danger"
          onPress={onSos}
          loading={busy === "sos"}
        />
      </SectionCard>

      <View
        style={[
          styles.note,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Feather name="info" size={14} color={colors.mutedForeground} />
        <Text style={[styles.noteText, { color: colors.mutedForeground }]}>
          Reality check: if the phone is fully powered off, no app can keep
          tracking. ShieldX captures the last known location while the device
          is on and permission is granted.
        </Text>
      </View>
    </ScreenContainer>
  );
}

function CoordRow({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={styles.coordRow}>
      <Text style={[styles.coordLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
      <Text style={[styles.coordValue, { color: colors.foreground }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  toggleHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  warning: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  coords: {
    gap: 8,
  },
  coordRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  coordLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  coordValue: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  empty: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
  },
  emptyText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  contactText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  note: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
    alignItems: "flex-start",
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
