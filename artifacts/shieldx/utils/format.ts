export const formatCoord = (value?: number | null) => {
  if (value === undefined || value === null) {
    return "--";
  }

  return value.toFixed(5);
};

export const formatTimestamp = (
  timestamp?: string | number | Date | null
) => {
  if (!timestamp) {
    return "Unknown";
  }

  return new Date(timestamp).toLocaleString();
};

export const googleMapsLink = (
  latitude?: number | null,
  longitude?: number | null
) => {
  if (
    latitude === undefined ||
    longitude === undefined ||
    latitude === null ||
    longitude === null
  ) {
    return "";
  }

  return `https://maps.google.com/?q=${latitude},${longitude}`;
};