// utils/deviceInfo.ts

import * as Device from "expo-device";
import * as Application from "expo-application";
import { Platform } from "react-native";

export interface DeviceInfoData {
  deviceId: string;
  deviceName: string;
  brand: string | null;
  manufacturer: string | null;
  modelName: string | null;
  osName: string | null;
  osVersion: string | null;
  platform: string;
  appVersion: string | null;
}

export const getDeviceInfo = async (): Promise<DeviceInfoData> => {
  let deviceId = "unknown-device";

  try {
    // Android
    if (Platform.OS === "android") {
      const androidId = Application.getAndroidId();

      deviceId = androidId
        ? androidId
        : `android-${Date.now()}`;
    }

    // iOS
    else if (Platform.OS === "ios") {
      const iosId =
        await Application.getIosIdForVendorAsync();

      deviceId = iosId
        ? iosId
        : `ios-${Date.now()}`;
    }

    // Web / fallback
    else {
      deviceId = `web-${Date.now()}`;
    }
  } catch (error) {
    console.log("Device ID Error:", error);
  }

  return {
    deviceId,

    deviceName:
      Device.deviceName ||
      "Unknown Device",

    brand:
      Device.brand || null,

    manufacturer:
      Device.manufacturer || null,

    modelName:
      Device.modelName || null,

    osName:
      Device.osName || null,

    osVersion:
      Device.osVersion || null,

    platform:
      Platform.OS,

    appVersion:
      Application.nativeApplicationVersion ||
      "1.0.0",
  };
};