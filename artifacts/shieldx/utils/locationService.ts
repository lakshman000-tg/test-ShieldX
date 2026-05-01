import * as Location from "expo-location";

import { supabase } from "../lib/supabase";
import { saveCurrentDevice } from "./deviceService";

export const updateCurrentDeviceLocation = async () => {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (permission.status !== "granted") {
    console.log("Location permission denied");
    return null;
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  const savedDevice = await saveCurrentDevice();

  if (!savedDevice) {
    console.log("Device not saved");
    return null;
  }

  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;
  const accuracy = position.coords.accuracy;

  const { data: deviceData, error: deviceError } = await supabase
    .from("devices")
    .update({
      last_latitude: latitude,
      last_longitude: longitude,
      last_accuracy: accuracy,
      last_seen: new Date().toISOString(),
    })
    .eq("id", savedDevice.id)
    .select()
    .single();

  if (deviceError) {
    console.log("DEVICE LOCATION UPDATE ERROR:", deviceError.message);
    return null;
  }

  const { error: locationError } = await supabase.from("locations").insert({
    user_id: savedDevice.user_id,
    device_id: savedDevice.id,
    latitude,
    longitude,
    accuracy,
  });

  if (locationError) {
    console.log("LOCATION HISTORY INSERT ERROR:", locationError.message);
  }

  console.log("LOCATION UPDATED:", deviceData);
  return deviceData;
};