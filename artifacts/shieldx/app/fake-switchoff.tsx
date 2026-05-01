import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { PrimaryButton } from "@/components/PrimaryButton";
import { useColors } from "@/hooks/useColors";
import { useShieldx } from "@/hooks/useShieldx";

type Stage = "intro" | "menu" | "powering" | "dark";

export default function FakeSwitchOffScreen() {
  const colors = useColors();
  const router = useRouter();
  const { recordDemo, refreshLocation } = useShieldx();

  const [stage, setStage] = useState<Stage>("intro");
  const [exitTaps, setExitTaps] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (stage === "powering") {
      Animated.timing(fade, {
        toValue: 1,
        duration: 1800,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start(async () => {
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        } catch {}
        await refreshLocation();
        await recordDemo(
          "Fake switch-off engaged",
          "Decoy power-off screen shown. Last known location captured silently.",
          "suspicious",
        );
        setStage("dark");
      });
    }
  }, [stage, fade, recordDemo, refreshLocation]);

  const onPowerOff = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    setStage("powering");
  };

  const handleExitTap = async () => {
    const next = exitTaps + 1;
    setExitTaps(next);
    try {
      await Haptics.selectionAsync();
    } catch {}
    if (next >= 5) {
      router.back();
    }
  };

  if (stage === "intro") {
    return (
      <View style={[styles.intro, { backgroundColor: colors.background }]}>
        <Stack.Screen
          options={{
            title: "Fake Switch-Off",
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.foreground,
            headerTitleStyle: { fontFamily: "Inter_600SemiBold" },
          }}
        />
        <View
          style={[
            styles.introCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.primary + "55",
              borderRadius: colors.radius + 4,
            },
          ]}
        >
          <View
            style={[
              styles.bigIcon,
              { backgroundColor: colors.primary + "22" },
            ]}
          >
            <Feather name="power" size={28} color={colors.primary} />
          </View>
          <Text style={[styles.introTitle, { color: colors.foreground }]}>
            Fake Switch-Off
          </Text>
          <Text style={[styles.introBody, { color: colors.mutedForeground }]}>
            ShieldX will simulate the device powering off so a thief thinks the
            phone is dead. In the background, your last known location is
            captured and an alert is logged.
          </Text>
          <View style={styles.bullets}>
            <BulletRow text="Decoy power-off screen will appear" />
            <BulletRow text="Location is captured silently" />
            <BulletRow text="Tap the top-right corner 5 times to exit" />
          </View>
          <PrimaryButton
            label="Start simulation"
            icon="play"
            onPress={() => setStage("menu")}
          />
          <PrimaryButton
            label="Cancel"
            icon="x"
            variant="ghost"
            onPress={() => router.back()}
          />
        </View>
      </View>
    );
  }

  if (stage === "menu") {
    return (
      <View style={styles.fakeMenu}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="light" />
        <View style={styles.fakeMenuCenter}>
          <Text style={styles.fakeMenuTitle}>Power off?</Text>
          <Text style={styles.fakeMenuHint}>
            Your phone will shut down completely.
          </Text>
          <View style={styles.fakeMenuRow}>
            <FakeMenuButton
              icon="power"
              label="Power off"
              tone="#ff4d6d"
              onPress={onPowerOff}
            />
            <FakeMenuButton
              icon="refresh-cw"
              label="Restart"
              tone="#ffffff22"
              onPress={onPowerOff}
            />
          </View>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.fakeCancel,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={styles.fakeCancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (stage === "powering") {
    return (
      <Animated.View
        style={[
          styles.powering,
          {
            opacity: fade.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 1],
            }),
          },
        ]}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="light" />
        <Animated.View style={{ opacity: fade.interpolate({ inputRange: [0, 1], outputRange: [1, 0.05] }) }}>
          <ActivityIndicator color="#ffffff" size="large" />
          <Text style={styles.poweringText}>Shutting down…</Text>
        </Animated.View>
      </Animated.View>
    );
  }

  return (
    <View style={styles.dark}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" hidden />
      <Pressable style={styles.exitHotspot} onPress={handleExitTap} />
      {exitTaps > 0 ? (
        <Text style={styles.exitHint}>
          {5 - exitTaps} more tap{5 - exitTaps === 1 ? "" : "s"} to exit
        </Text>
      ) : null}
    </View>
  );
}

function BulletRow({ text }: { text: string }) {
  const colors = useColors();
  return (
    <View style={styles.bulletRow}>
      <Feather name="check" size={14} color={colors.primary} />
      <Text style={[styles.bulletText, { color: colors.foreground }]}>
        {text}
      </Text>
    </View>
  );
}

function FakeMenuButton({
  icon,
  label,
  tone,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  tone: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.fakeMenuBtn,
        { backgroundColor: tone, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Feather name={icon} size={26} color="#ffffff" />
      <Text style={styles.fakeMenuBtnText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  intro: {
    flex: 1,
    padding: 18,
    paddingTop: 32,
  },
  introCard: {
    padding: 20,
    borderWidth: 1,
    gap: 14,
  },
  bigIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  introTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  introBody: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  bullets: {
    gap: 8,
    marginTop: 4,
    marginBottom: 4,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bulletText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  fakeMenu: {
    flex: 1,
    backgroundColor: "#000000",
  },
  fakeMenuCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 36,
  },
  fakeMenuTitle: {
    color: "#ffffff",
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  fakeMenuHint: {
    color: "#999999",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: -24,
  },
  fakeMenuRow: {
    flexDirection: "row",
    gap: 24,
  },
  fakeMenuBtn: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  fakeMenuBtnText: {
    color: "#ffffff",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    marginTop: 4,
  },
  fakeCancel: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  fakeCancelText: {
    color: "#ffffff",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  powering: {
    flex: 1,
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  poweringText: {
    color: "#ffffff",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    marginTop: 12,
    textAlign: "center",
  },
  dark: {
    flex: 1,
    backgroundColor: "#000000",
  },
  exitHotspot: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 110,
    height: 110,
  },
  exitHint: {
    position: "absolute",
    bottom: 32,
    alignSelf: "center",
    color: "#33334d",
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
