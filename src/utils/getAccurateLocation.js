// src/utils/getAccurateLocation.js
export const getAccurateLocation = async () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      // Fallback coordinates (Mumbai)
      resolve({ lat: 19.076, lng: 72.8777 });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;

        // Validate coordinates
        if (
          latitude === 0 &&
          longitude === 0 &&
          !(latitude >= 6 && latitude <= 37 && longitude >= 68 && longitude <= 97)
        ) {
          // Fallback if invalid
          resolve({ lat: 19.076, lng: 72.8777 });
        } else {
          resolve({ lat: latitude, lng: longitude });
        }
      },
      (err) => {
        console.warn("Geolocation error:", err);
        // Fallback if error
        resolve({ lat: 19.076, lng: 72.8777 });
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  });
};
