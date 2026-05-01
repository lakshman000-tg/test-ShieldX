import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Platform } from "react-native";

import {
  analyzeUrl,
  extractUrls,
  type RiskLevel,
  type ScanResult,
} from "../utils/fraudDetector";

export interface User {
  name: string;
  email: string;
  phone: string;
  emergencyName: string;
  emergencyPhone: string;
  password: string;
}

export interface LocationPoint {
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number | null;
}

export type AlertCategory =
  | "location"
  | "theft-mode"
  | "fraud-link"
  | "sms-scan"
  | "demo";

export type AlertSeverity = RiskLevel | "info";

export interface AlertItem {
  id: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  detail: string;
  timestamp: number;
  url?: string;
  score?: number;
  source?: string;
  location?: LocationPoint;
}

interface PermissionState {
  location: "granted" | "denied" | "undetermined";
}

interface ShieldxContextValue {
  ready: boolean;
  user: User | null;
  theftMode: boolean;
  lastLocation: LocationPoint | null;
  alerts: AlertItem[];
  permissions: PermissionState;
  fraudHistory: AlertItem[];
  smsHistory: AlertItem[];
  totalAlerts: number;
  fraudCount: number;
  register: (u: User) => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
  updateUser: (patch: Partial<User>) => Promise<void>;
  toggleTheftMode: () => Promise<void>;
  refreshLocation: () => Promise<LocationPoint | null>;
  triggerSos: () => Promise<void>;
  scanUrl: (url: string, source?: AlertCategory) => ScanResult;
  scanSmsText: (text: string) => ScanResult[];
  recordDemo: (
    title: string,
    detail: string,
    severity?: AlertSeverity,
  ) => Promise<void>;
  clearHistory: () => Promise<void>;
  requestLocationPermission: () => Promise<PermissionState["location"]>;
}

const STORAGE_KEYS = {
  user: "shieldx:user",
  theft: "shieldx:theftMode",
  location: "shieldx:lastLocation",
  alerts: "shieldx:alerts",
};

const ShieldxContext = createContext<ShieldxContextValue | undefined>(undefined);

function makeId() {
  return Date.now().toString() + Math.random().toString(36).substring(2, 10);
}

export function ShieldxProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [theftMode, setTheftMode] = useState<boolean>(false);
  const [lastLocation, setLastLocation] = useState<LocationPoint | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionState>({
    location: "undetermined",
  });

  useEffect(() => {
    (async () => {
      try {
        const [u, t, l, a] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.user),
          AsyncStorage.getItem(STORAGE_KEYS.theft),
          AsyncStorage.getItem(STORAGE_KEYS.location),
          AsyncStorage.getItem(STORAGE_KEYS.alerts),
        ]);
        if (u) setUser(JSON.parse(u));
        if (t) setTheftMode(JSON.parse(t));
        if (l) setLastLocation(JSON.parse(l));
        if (a) setAlerts(JSON.parse(a));

        if (Platform.OS !== "web") {
          const { status } = await Location.getForegroundPermissionsAsync();
          setPermissions({
            location:
              status === "granted"
                ? "granted"
                : status === "denied"
                  ? "denied"
                  : "undetermined",
          });
        }
      } catch (e) {
        console.warn("Failed to load ShieldX state", e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persistAlerts = useCallback(async (next: AlertItem[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(next));
    } catch {}
  }, []);

  const pushAlert = useCallback(
    (alert: Omit<AlertItem, "id" | "timestamp"> & { timestamp?: number }) => {
      const item: AlertItem = {
        id: makeId(),
        timestamp: alert.timestamp ?? Date.now(),
        ...alert,
      };
      setAlerts((prev) => {
        const next = [item, ...prev].slice(0, 200);
        void persistAlerts(next);
        return next;
      });
      return item;
    },
    [persistAlerts],
  );

  const register = useCallback(async (u: User) => {
    setUser(u);
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(u));
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.user);
      if (!stored) return false;
      const parsed: User = JSON.parse(stored);
      if (
        parsed.email.toLowerCase() === email.trim().toLowerCase() &&
        parsed.password === password
      ) {
        setUser(parsed);
        return true;
      }
      return false;
    },
    [],
  );

  const logout = useCallback(async () => {
    setUser(null);
  }, []);

  const resetPassword = useCallback(
    async (email: string, newPassword: string) => {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.user);
      if (!stored) return false;
      const parsed: User = JSON.parse(stored);
      if (parsed.email.toLowerCase() !== email.trim().toLowerCase()) {
        return false;
      }
      const next: User = { ...parsed, password: newPassword };
      await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(next));
      return true;
    },
    [],
  );

  const updateUser = useCallback(
    async (patch: Partial<User>) => {
      if (!user) return;
      const next: User = { ...user, ...patch };
      setUser(next);
      await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(next));
    },
    [user],
  );

  const requestLocationPermission = useCallback(async () => {
    if (Platform.OS === "web") {
      if (typeof navigator !== "undefined" && "geolocation" in navigator) {
        setPermissions({ location: "granted" });
        return "granted" as const;
      }
      setPermissions({ location: "denied" });
      return "denied" as const;
    }
    const { status } = await Location.requestForegroundPermissionsAsync();
    const next =
      status === "granted"
        ? "granted"
        : status === "denied"
          ? "denied"
          : "undetermined";
    setPermissions({ location: next });
    return next;
  }, []);

  const captureLocation = useCallback(async (): Promise<LocationPoint | null> => {
    try {
      if (Platform.OS === "web") {
        if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
          return null;
        }
        return await new Promise<LocationPoint | null>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) =>
              resolve({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                accuracy: pos.coords.accuracy,
                timestamp: Date.now(),
              }),
            () => resolve(null),
            { enableHighAccuracy: true, timeout: 8000 },
          );
        });
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
        timestamp: Date.now(),
      };
    } catch {
      return null;
    }
  }, []);

  const refreshLocation = useCallback(async (): Promise<LocationPoint | null> => {
    const perm = await requestLocationPermission();
    if (perm !== "granted") return null;
    const loc = await captureLocation();
    if (loc) {
      setLastLocation(loc);
      await AsyncStorage.setItem(STORAGE_KEYS.location, JSON.stringify(loc));
      pushAlert({
        category: "location",
        severity: "info",
        title: "Location updated",
        detail: `Lat ${loc.latitude.toFixed(5)}, Lng ${loc.longitude.toFixed(5)}`,
        location: loc,
      });
    }
    return loc;
  }, [captureLocation, pushAlert, requestLocationPermission]);

  const toggleTheftMode = useCallback(async () => {
    const next = !theftMode;
    setTheftMode(next);
    await AsyncStorage.setItem(STORAGE_KEYS.theft, JSON.stringify(next));

    if (next) {
      const perm = await requestLocationPermission();
      let loc: LocationPoint | null = null;
      if (perm === "granted") {
        loc = await captureLocation();
        if (loc) {
          setLastLocation(loc);
          await AsyncStorage.setItem(
            STORAGE_KEYS.location,
            JSON.stringify(loc),
          );
        }
      }
      pushAlert({
        category: "theft-mode",
        severity: "suspicious",
        title: "Theft Mode activated",
        detail: loc
          ? `Last known location captured at ${new Date(loc.timestamp).toLocaleTimeString()}`
          : "Permission not granted — no location captured",
        location: loc ?? undefined,
      });
    } else {
      pushAlert({
        category: "theft-mode",
        severity: "info",
        title: "Theft Mode deactivated",
        detail: "Tracking has been turned off",
      });
    }
  }, [captureLocation, pushAlert, requestLocationPermission, theftMode]);

  const triggerSos = useCallback(async () => {
    const loc = await captureLocation();
    if (loc) {
      setLastLocation(loc);
      await AsyncStorage.setItem(STORAGE_KEYS.location, JSON.stringify(loc));
    }
    pushAlert({
      category: "theft-mode",
      severity: "dangerous",
      title: "Emergency SOS triggered",
      detail: user?.emergencyName
        ? `Emergency contact: ${user.emergencyName} • ${user.emergencyPhone}`
        : "No emergency contact configured",
      location: loc ?? undefined,
    });
  }, [captureLocation, pushAlert, user?.emergencyName, user?.emergencyPhone]);

  const scanUrl = useCallback(
    (url: string, source: AlertCategory = "fraud-link"): ScanResult => {
      const result = analyzeUrl(url);
      pushAlert({
        category: source,
        severity: result.level,
        title:
          result.level === "dangerous"
            ? "Dangerous link detected"
            : result.level === "suspicious"
              ? "Suspicious link detected"
              : "Link appears safe",
        detail: result.reasons[0] ?? "Scan completed",
        url: result.url,
        score: result.score,
        source: source === "sms-scan" ? "SMS / Notification Demo" : "Manual scan",
      });
      return result;
    },
    [pushAlert],
  );

  const scanSmsText = useCallback(
    (text: string): ScanResult[] => {
      const urls = extractUrls(text);
      return urls.map((u) => scanUrl(u, "sms-scan"));
    },
    [scanUrl],
  );

  const recordDemo = useCallback(
    async (title: string, detail: string, severity: AlertSeverity = "info") => {
      pushAlert({
        category: "demo",
        severity,
        title,
        detail,
        source: "Demo Lab",
      });
    },
    [pushAlert],
  );

  const clearHistory = useCallback(async () => {
    setAlerts([]);
    await AsyncStorage.removeItem(STORAGE_KEYS.alerts);
  }, []);

  const value = useMemo<ShieldxContextValue>(() => {
    const fraudHistory = alerts.filter(
      (a) => a.category === "fraud-link" || a.category === "sms-scan",
    );
    const smsHistory = alerts.filter((a) => a.category === "sms-scan");
    return {
      ready,
      user,
      theftMode,
      lastLocation,
      alerts,
      permissions,
      fraudHistory,
      smsHistory,
      totalAlerts: alerts.length,
      fraudCount: fraudHistory.filter(
        (a) => a.severity === "dangerous" || a.severity === "suspicious",
      ).length,
      register,
      login,
      logout,
      resetPassword,
      updateUser,
      toggleTheftMode,
      refreshLocation,
      triggerSos,
      scanUrl,
      scanSmsText,
      recordDemo,
      clearHistory,
      requestLocationPermission,
    };
  }, [
    alerts,
    lastLocation,
    login,
    logout,
    permissions,
    ready,
    recordDemo,
    refreshLocation,
    register,
    requestLocationPermission,
    resetPassword,
    scanSmsText,
    scanUrl,
    theftMode,
    toggleTheftMode,
    triggerSos,
    updateUser,
    user,
    clearHistory,
  ]);

  return (
    <ShieldxContext.Provider value={value}>{children}</ShieldxContext.Provider>
  );
}

export function useShieldx(): ShieldxContextValue {
  const ctx = useContext(ShieldxContext);
  if (!ctx) {
    throw new Error("useShieldx must be used within a ShieldxProvider");
  }
  return ctx;
}
