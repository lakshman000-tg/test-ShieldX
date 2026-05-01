import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { ActiveDevicesSection } from "@/components/ActiveDevicesSection";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenContainer } from "@/components/ScreenContainer";
import { ScreenHeader } from "@/components/ScreenHeader";
import { SectionCard } from "@/components/SectionCard";
import { TextField } from "@/components/TextField";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";
import { setDeviceOffline, updateLastActive } from "@/utils/deviceService";

const HEARTBEAT_INTERVAL_MS = 3 * 60 * 1000;

export default function ProfileScreen() {
  const colors = useColors();
  const router = useRouter();
  const { user, updateUser, logout, permissions } = useShieldx();

  const [name, setName] = useState(user?.emergencyName ?? "");
  const [phone, setPhone] = useState(user?.emergencyPhone ?? "");
  const [saved, setSaved] = useState(false);

  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    void updateLastActive({ isOnline: true });

    heartbeatRef.current = setInterval(() => {
      void updateLastActive({ isOnline: true });
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      if (heartbeatRef.current) clearInterval(heartbeatRef.current);
      void setDeviceOffline();
    };
  }, []);

  const onSave = async () => {
    await updateUser({ emergencyName: name.trim(), emergencyPhone: phone.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const onLogout = async () => {
    await setDeviceOffline();
    await logout();
    router.replace("/(auth)/login");
  };

  return (
    <ScreenContainer>
      <ScreenHeader title="Profile" subtitle="Your ShieldX account & settings" />

      <SectionCard>
        <View style={styles.profile}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: colors.primary + "22",
                borderColor: colors.primary + "55",
              },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {(user?.name?.[0] ?? "S").toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.name, { color: colors.foreground }]}>
              {user?.name || "ShieldX user"}
            </Text>
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
              {user?.email || "—"}
            </Text>
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
              {user?.phone || "No phone"}
            </Text>
          </View>
        </View>
      </SectionCard>

      <SectionCard
        title="Emergency contact"
        subtitle="Used by SOS and theft alerts"
      >
        <TextField
          label="Name"
          icon="user"
          value={name}
          onChangeText={setName}
        />
        <TextField
          label="Phone"
          icon="phone"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        <PrimaryButton
          label={saved ? "Saved!" : "Save changes"}
          icon={saved ? "check" : "save"}
          onPress={onSave}
        />
      </SectionCard>

      <SectionCard title="Active Login Devices" subtitle="Devices signed in to your account">
        <ActiveDevicesSection />
      </SectionCard>

      <SectionCard
        title="Permissions"
        right={
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        }
      >
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Feather name="map-pin" size={16} color={colors.primary} />
            <Text style={[styles.rowLabel, { color: colors.foreground }]}>
              Location
            </Text>
          </View>
          <Text
            style={[
              styles.rowValue,
              {
                color:
                  permissions.location === "granted"
                    ? colors.success
                    : colors.warning,
              },
            ]}
          >
            {permissions.location === "granted" ? "Granted" : "Pending"}
          </Text>
        </View>
        <PrimaryButton
          label="Review permission details"
          icon="shield"
          variant="secondary"
          onPress={() => router.push("/permissions")}
        />
      </SectionCard>

      <SectionCard title="Privacy">
        <View style={styles.row}>
          <Feather name="info" size={16} color={colors.primary} />
          <Text style={[styles.privacy, { color: colors.mutedForeground }]}>
            ShieldX does not access SMS, contacts, notifications, camera, or
            background location without your explicit action. All data stays on
            this device.
          </Text>
        </View>
      </SectionCard>

      <PrimaryButton
        label="Sign out"
        icon="log-out"
        variant="danger"
        onPress={onLogout}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  avatarText: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  name: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  meta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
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
  rowLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  rowValue: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  privacy: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
});
