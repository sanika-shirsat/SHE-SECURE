// src/utils/getDistance.js

// Haversine formula to calculate distance between two coordinates
export function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // distance in meters
}

// ✅ New function: check if inside any safe zone
export function isInsideAnySafeZone(lat, lng, safeZones) {
  if (!safeZones || safeZones.length === 0) return false;

  return safeZones.some((zone) => {
    const distance = getDistance(lat, lng, zone.lat, zone.lng);
    return distance <= (zone.radius || 100); // default 100m radius
  });
}
