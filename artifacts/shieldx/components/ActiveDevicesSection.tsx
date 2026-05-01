import { Feather } from "@expo/vector-icons";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import {
  type ActiveDevice,
  type LoginHistoryItem,
  getAllDevices,
  getCurrentDeviceId,
  getLoginHistory,
  markDeviceSuspicious,
  removeDevice,
} from "@/utils/deviceService";

function formatRelativeTime(isoString: string | null): string {
  if (!isoString) return "Never";
  const diff = Date.now() - new Date(isoString).getTime();
  const secs = Math.floor(diff / 1000);
  if (secs < 60) return "Just now";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatDateTime(isoString: string | null): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  return d.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatLocation(lat: number | null, lon: number | null): string {
  if (lat === null || lon === null) return "";
  return `${lat.toFixed(3)}, ${lon.toFixed(3)}`;
}

function PlatformIcon({ platform }: { platform: string }) {
  const colors = useColors();
  const isIos = platform === "ios";
  const isAndroid = platform === "android";
  return (
    <Feather
      name={isIos ? "smartphone" : isAndroid ? "smartphone" : "monitor"}
      size={14}
      color={colors.mutedForeground}
    />
  );
}

interface DeviceCardProps {
  device: ActiveDevice;
  isCurrent: boolean;
  onLogout: (device: ActiveDevice) => void;
  onToggleSuspicious: (device: ActiveDevice) => void;
}

function DeviceCard({
  device,
  isCurrent,
  onLogout,
  onToggleSuspicious,
}: DeviceCardProps) {
  const colors = useColors();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (device.is_online) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.4,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [device.is_online, pulseAnim]);

  const borderColor = device.is_suspicious
    ? colors.warning + "88"
    : isCurrent
      ? colors.primary + "66"
      : colors.border;

  const bg = device.is_suspicious
    ? colors.warning + "0a"
    : isCurrent
      ? colors.primary + "08"
      : colors.card;

  return (
    <View
      style={[
        styles.deviceCard,
        { backgroundColor: bg, borderColor },
      ]}
    >
      <View style={styles.deviceHeader}>
        <View style={styles.deviceTitleRow}>
          <PlatformIcon platform={device.platform} />
          <Text style={[styles.deviceName, { color: colors.foreground }]}>
            {device.device_name || "Unknown Device"}
          </Text>
          {isCurrent && (
            <View
              style={[
                styles.badge,
                { backgroundColor: colors.primary + "22" },
              ]}
            >
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                This device
              </Text>
            </View>
          )}
          {device.is_suspicious && (
            <View
              style={[
                styles.badge,
                { backgroundColor: colors.warning + "22" },
              ]}
            >
              <Feather name="alert-triangle" size={10} color={colors.warning} />
              <Text style={[styles.badgeText, { color: colors.warning }]}>
                Suspicious
              </Text>
            </View>
          )}
        </View>

        <Animated.View
          style={[
            styles.onlineDot,
            {
              backgroundColor: device.is_online ? colors.success : colors.mutedForeground,
              opacity: device.is_online ? pulseAnim : 1,
            },
          ]}
        />
      </View>

      <View style={styles.deviceMeta}>
        <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
          {[
            device.model_name,
            device.platform === "ios"
              ? "iPhone"
              : device.platform === "android"
                ? "Android"
                : device.platform,
            device.os_name && device.os_version
              ? `${device.os_name} ${device.os_version}`
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>

      <View style={styles.deviceStats}>
        <View style={styles.statItem}>
          <Feather name="clock" size={12} color={colors.mutedForeground} />
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            Login
          </Text>
          <Text style={[styles.statValue, { color: colors.foreground }]}>
            {formatDateTime(device.login_time)}
          </Text>
        </View>

        <View style={styles.statItem}>
          <Feather name="activity" size={12} color={colors.mutedForeground} />
          <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
            {device.is_online ? "Online" : "Last seen"}
          </Text>
          <Text
            style={[
              styles.statValue,
              {
                color: device.is_online ? colors.success : colors.foreground,
              },
            ]}
          >
            {device.is_online ? "Active now" : formatRelativeTime(device.last_seen)}
          </Text>
        </View>

        {device.battery_level !== null && (
          <View style={styles.statItem}>
            <Feather
              name="battery"
              size={12}
              color={
                device.battery_level < 0.2
                  ? colors.warning
                  : colors.mutedForeground
              }
            />
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Battery
            </Text>
            <Text
              style={[
                styles.statValue,
                {
                  color:
                    device.battery_level < 0.2
                      ? colors.warning
                      : colors.foreground,
                },
              ]}
            >
              {Math.round(device.battery_level * 100)}%
            </Text>
          </View>
        )}

        {(device.last_latitude !== null && device.last_longitude !== null) && (
          <View style={styles.statItem}>
            <Feather name="map-pin" size={12} color={colors.mutedForeground} />
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Location
            </Text>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {formatLocation(device.last_latitude, device.last_longitude)}
            </Text>
          </View>
        )}
      </View>

      {!isCurrent && (
        <View style={styles.deviceActions}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              {
                backgroundColor: device.is_suspicious
                  ? colors.success + "18"
                  : colors.warning + "18",
                borderColor: device.is_suspicious
                  ? colors.success + "44"
                  : colors.warning + "44",
              },
            ]}
            onPress={() => onToggleSuspicious(device)}
          >
            <Feather
              name={device.is_suspicious ? "shield" : "alert-triangle"}
              size={13}
              color={device.is_suspicious ? colors.success : colors.warning}
            />
            <Text
              style={[
                styles.actionBtnText,
                {
                  color: device.is_suspicious ? colors.success : colors.warning,
                },
              ]}
            >
              {device.is_suspicious ? "Clear" : "Mark suspicious"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionBtn,
              {
                backgroundColor: colors.destructive + "18",
                borderColor: colors.destructive + "44",
              },
            ]}
            onPress={() => onLogout(device)}
          >
            <Feather name="log-out" size={13} color={colors.destructive} />
            <Text style={[styles.actionBtnText, { color: colors.destructive }]}>
              Log out
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

interface LoginHistoryCardProps {
  item: LoginHistoryItem;
}

function LoginHistoryCard({ item }: LoginHistoryCardProps) {
  const colors = useColors();
  const isIos = item.platform === "ios";
  return (
    <View
      style={[
        styles.historyRow,
        { borderBottomColor: colors.border },
      ]}
    >
      <Feather
        name={isIos ? "smartphone" : "smartphone"}
        size={14}
        color={colors.mutedForeground}
      />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.historyDevice, { color: colors.foreground }]}>
          {item.device_name || "Unknown device"}
        </Text>
        <Text style={[styles.historyMeta, { color: colors.mutedForeground }]}>
          {item.platform
            ? item.platform === "ios"
              ? "iPhone"
              : item.platform === "android"
                ? "Android"
                : item.platform
            : "Unknown"}
          {" · "}
          {formatDateTime(item.login_time)}
        </Text>
      </View>
    </View>
  );
}

export function ActiveDevicesSection() {
  const colors = useColors();
  const [devices, setDevices] = useState<ActiveDevice[]>([]);
  const [history, setHistory] = useState<LoginHistoryItem[]>([]);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showHistory, setShowHistory] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [devs, hist, curId] = await Promise.all([
      getAllDevices(),
      getLoginHistory(),
      getCurrentDeviceId(),
    ]);
    setDevices(devs);
    setHistory(hist);
    setCurrentDeviceId(curId);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleLogout = useCallback(
    (device: ActiveDevice) => {
      Alert.alert(
        "Log out device",
        `Remove "${device.device_name}" from your account? This will sign it out.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Log out",
            style: "destructive",
            onPress: async () => {
              const ok = await removeDevice(device.id);
              if (ok) {
                setDevices((prev) => prev.filter((d) => d.id !== device.id));
              } else {
                Alert.alert("Error", "Could not remove device. Try again.");
              }
            },
          },
        ]
      );
    },
    []
  );

  const handleToggleSuspicious = useCallback(
    (device: ActiveDevice) => {
      const next = !device.is_suspicious;
      Alert.alert(
        next ? "Mark as suspicious?" : "Clear suspicious flag?",
        next
          ? `Flag "${device.device_name}" as a suspicious device.`
          : `Remove suspicious flag from "${device.device_name}".`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: next ? "Mark suspicious" : "Clear",
            onPress: async () => {
              const ok = await markDeviceSuspicious(device.id, next);
              if (ok) {
                setDevices((prev) =>
                  prev.map((d) =>
                    d.id === device.id ? { ...d, is_suspicious: next } : d
                  )
                );
              }
            },
          },
        ]
      );
    },
    []
  );

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Feather name="monitor" size={16} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Active Login Devices
          </Text>
          <View
            style={[
              styles.countBadge,
              { backgroundColor: colors.primary + "22" },
            ]}
          >
            <Text style={[styles.countText, { color: colors.primary }]}>
              {devices.length}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={load} disabled={loading}>
          <Feather
            name="refresh-cw"
            size={15}
            color={loading ? colors.mutedForeground : colors.primary}
          />
        </TouchableOpacity>
      </View>

      <Text style={[styles.sectionSubtitle, { color: colors.mutedForeground }]}>
        All devices currently signed in to your account
      </Text>

      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
            Loading devices…
          </Text>
        </View>
      ) : devices.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: colors.muted, borderColor: colors.border },
          ]}
        >
          <Feather name="monitor" size={22} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            No devices found
          </Text>
        </View>
      ) : (
        devices.map((device) => (
          <DeviceCard
            key={device.id}
            device={device}
            isCurrent={device.device_id === currentDeviceId}
            onLogout={handleLogout}
            onToggleSuspicious={handleToggleSuspicious}
          />
        ))
      )}

      <TouchableOpacity
        style={styles.historyToggle}
        onPress={() => setShowHistory((v) => !v)}
      >
        <Feather
          name="list"
          size={14}
          color={colors.primary}
        />
        <Text style={[styles.historyToggleText, { color: colors.primary }]}>
          {showHistory ? "Hide" : "Show"} login history ({history.length})
        </Text>
        <Feather
          name={showHistory ? "chevron-up" : "chevron-down"}
          size={14}
          color={colors.primary}
        />
      </TouchableOpacity>

      {showHistory && (
        <View
          style={[
            styles.historyBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {history.length === 0 ? (
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No login history yet
            </Text>
          ) : (
            history.map((item) => (
              <LoginHistoryCard key={item.id} item={item} />
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: -4,
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  countText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 16,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  emptyBox: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  deviceCard: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    gap: 10,
  },
  deviceHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  deviceTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
    flexWrap: "wrap",
  },
  deviceName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    flexShrink: 1,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  onlineDot: {
    width: 9,
    height: 9,
    borderRadius: 99,
    marginLeft: 8,
  },
  deviceMeta: {
    marginTop: -4,
  },
  metaText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  deviceStats: {
    gap: 6,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    width: 60,
  },
  statValue: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  deviceActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionBtnText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  historyToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  historyToggleText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  historyBox: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  historyRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyDevice: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  historyMeta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
