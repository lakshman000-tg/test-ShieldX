import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

import { supabase } from "../lib/supabase";
import { getDeviceInfo } from "./deviceInfo";

const CURRENT_DEVICE_ID_KEY = "shieldx:currentDeviceDbId";
const SESSION_ID_KEY = "shieldx:sessionId";

function generateSessionId(): string {
  return `sess_${Date.now()}_${Math.random().toString(36).substring(2, 12)}`;
}

async function getOrCreateSessionId(): Promise<string> {
  try {
    const existing = await AsyncStorage.getItem(SESSION_ID_KEY);
    if (existing) return existing;
    const newId = generateSessionId();
    await AsyncStorage.setItem(SESSION_ID_KEY, newId);
    return newId;
  } catch {
    return generateSessionId();
  }
}

export interface ActiveDevice {
  id: string;
  device_id: string;
  device_name: string;
  brand: string | null;
  model_name: string | null;
  platform: string;
  os_name: string | null;
  os_version: string | null;
  login_time: string | null;
  last_seen: string | null;
  is_online: boolean;
  battery_level: number | null;
  last_latitude: number | null;
  last_longitude: number | null;
  is_suspicious: boolean;
  session_id: string | null;
}

export interface LoginHistoryItem {
  id: string;
  user_id: string;
  device_id: string | null;
  device_name: string | null;
  platform: string | null;
  login_time: string;
  latitude: number | null;
  longitude: number | null;
}

export const saveCurrentDevice = async (options?: {
  batteryLevel?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  isOnline?: boolean;
}) => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.log("No logged user found");
    return null;
  }

  const deviceInfo = await getDeviceInfo();
  const sessionId = await getOrCreateSessionId();

  const payload: Record<string, unknown> = {
    user_id: user.id,
    device_id: deviceInfo.deviceId,
    device_name: deviceInfo.deviceName,
    brand: deviceInfo.brand,
    model_name: deviceInfo.modelName,
    platform: deviceInfo.platform,
    os_name: deviceInfo.osName,
    os_version: deviceInfo.osVersion,
    app_version: deviceInfo.appVersion,
    last_seen: new Date().toISOString(),
    is_online: options?.isOnline ?? true,
    session_id: sessionId,
  };

  if (options?.batteryLevel !== undefined && options.batteryLevel !== null) {
    payload.battery_level = options.batteryLevel;
  }
  if (options?.latitude !== undefined && options.latitude !== null) {
    payload.last_latitude = options.latitude;
  }
  if (options?.longitude !== undefined && options.longitude !== null) {
    payload.last_longitude = options.longitude;
  }

  const { data, error } = await supabase
    .from("devices")
    .upsert(payload, { onConflict: "user_id,device_id" })
    .select()
    .single();

  if (error) {
    console.log("SAVE DEVICE ERROR:", error.message);
    return null;
  }

  console.log("DEVICE SAVED:", data);

  try {
    await AsyncStorage.setItem(CURRENT_DEVICE_ID_KEY, data.id);
  } catch {}

  return data;
};

export const saveLoginEvent = async () => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return;

  const deviceInfo = await getDeviceInfo();

  const { error } = await supabase.from("login_history").insert({
    user_id: user.id,
    device_id: deviceInfo.deviceId,
    device_name: deviceInfo.deviceName,
    platform: Platform.OS,
    login_time: new Date().toISOString(),
  });

  if (error) {
    console.log("LOGIN HISTORY INSERT ERROR:", error.message);
  }
};

export const getAllDevices = async (): Promise<ActiveDevice[]> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return [];

  const { data, error } = await supabase
    .from("devices")
    .select("*")
    .eq("user_id", user.id)
    .order("last_seen", { ascending: false });

  if (error) {
    console.log("GET DEVICES ERROR:", error.message);
    return [];
  }

  const ONLINE_THRESHOLD_MS = 5 * 60 * 1000;

  return (data ?? []).map((d) => ({
    ...d,
    is_online: d.last_seen
      ? Date.now() - new Date(d.last_seen).getTime() < ONLINE_THRESHOLD_MS
      : false,
    is_suspicious: d.is_suspicious ?? false,
    battery_level: d.battery_level ?? null,
  })) as ActiveDevice[];
};

export const removeDevice = async (deviceDbId: string): Promise<boolean> => {
  const storedId = await AsyncStorage.getItem(CURRENT_DEVICE_ID_KEY).catch(
    () => null
  );
  if (storedId === deviceDbId) {
    console.warn("Cannot remove current device");
    return false;
  }

  const { error } = await supabase
    .from("devices")
    .delete()
    .eq("id", deviceDbId);

  if (error) {
    console.log("REMOVE DEVICE ERROR:", error.message);
    return false;
  }

  return true;
};

export const markDeviceSuspicious = async (
  deviceDbId: string,
  suspicious: boolean
): Promise<boolean> => {
  const { error } = await supabase
    .from("devices")
    .update({ is_suspicious: suspicious })
    .eq("id", deviceDbId);

  if (error) {
    console.log("MARK SUSPICIOUS ERROR:", error.message);
    return false;
  }

  return true;
};

export const updateLastActive = async (options?: {
  batteryLevel?: number | null;
  isOnline?: boolean;
}): Promise<void> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return;

  const deviceInfo = await getDeviceInfo();

  const payload: Record<string, unknown> = {
    last_seen: new Date().toISOString(),
    is_online: options?.isOnline ?? true,
  };

  if (options?.batteryLevel !== undefined && options.batteryLevel !== null) {
    payload.battery_level = options.batteryLevel;
  }

  const { error } = await supabase
    .from("devices")
    .update(payload)
    .eq("user_id", user.id)
    .eq("device_id", deviceInfo.deviceId);

  if (error) {
    console.log("UPDATE LAST ACTIVE ERROR:", error.message);
  }
};

export const getLoginHistory = async (): Promise<LoginHistoryItem[]> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return [];

  const { data, error } = await supabase
    .from("login_history")
    .select("*")
    .eq("user_id", user.id)
    .order("login_time", { ascending: false })
    .limit(20);

  if (error) {
    console.log("GET LOGIN HISTORY ERROR:", error.message);
    return [];
  }

  return (data ?? []) as LoginHistoryItem[];
};

export const getCurrentDeviceId = async (): Promise<string | null> => {
  const deviceInfo = await getDeviceInfo();
  return deviceInfo.deviceId;
};

export const setDeviceOffline = async (): Promise<void> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return;

  const deviceInfo = await getDeviceInfo();

  await supabase
    .from("devices")
    .update({ is_online: false, last_seen: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("device_id", deviceInfo.deviceId);
};

export const checkIsNewDevice = async (): Promise<boolean> => {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return false;

  const deviceInfo = await getDeviceInfo();

  const { data } = await supabase
    .from("login_history")
    .select("id")
    .eq("user_id", user.id)
    .eq("device_id", deviceInfo.deviceId)
    .limit(2);

  return (data?.length ?? 0) <= 1;
};
