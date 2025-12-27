// src/components/SafetyManager.js
import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { ref, onValue, set, push } from "firebase/database";
import { MapContainer, TileLayer, Marker, Circle, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios";
import L from "leaflet";

// Custom marker icon
const customIcon = L.icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  shadowSize: [41, 41],
});

// OpenRouteService API key (replace with your actual key)
const ORS_API_KEY = "YOUR_API_KEY_HERE";

// Helper to get current location
const getLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject("Geolocation not supported");
    else
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err.message),
        { enableHighAccuracy: true }
      );
  });

// Distance check for Safe Zones
export const isInsideAnySafeZone = (lat, lng, zones) => {
  for (const zone of zones) {
    const distance = Math.sqrt(
      (lat - zone.lat) ** 2 + (lng - zone.lng) ** 2
    ) * 111000; // approximate meters
    if (distance <= zone.radius) return zone;
  }
  return null;
};

export default function SafetyManager({ user, selectedGuardian }) {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [safeZones, setSafeZones] = useState([]);
  const [route, setRoute] = useState([]);
  const [destination, setDestination] = useState("");
  const [newZoneName, setNewZoneName] = useState("");
  const [newZoneRadius, setNewZoneRadius] = useState("");
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Checking safe zone...");

  // Fetch Safe Zones from Firebase
  useEffect(() => {
    if (!user) return;
    const safeZonesRef = ref(db, `safeZones/${user.uid}`);
    onValue(safeZonesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setSafeZones(Object.entries(data).map(([name, z]) => ({ name, ...z })));
      } else setSafeZones([]);
    });
  }, [user]);

  // Geo-fence check every 10s
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(async () => {
      try {
        const { lat, lng } = await getLocation();
        setCurrentLocation([lat, lng]);

        const insideZone = isInsideAnySafeZone(lat, lng, safeZones);
        if (insideZone) setStatusMessage(`✅ Inside Safe Zone: ${insideZone.name}`);
        else {
          setStatusMessage("⚠️ You are outside a safe zone!");
          if (selectedGuardian) {
            const sosRef = ref(db, `alerts/${auth.currentUser.uid}`);
            await push(sosRef, {
              email: auth.currentUser.email,
              guardian: selectedGuardian,
              lat,
              lng,
              mapsLink: `https://www.google.com/maps?q=${lat},${lng}`,
              type: "SOS",
              trigger: "Geo-fence",
              timestamp: new Date().toLocaleString(),
            });
          }
        }
      } catch (err) {
        console.error("Geo-fence error:", err);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [user, selectedGuardian, safeZones]);

  // Add Safe Zone
  const addSafeZone = async () => {
    if (!newZoneName || !newZoneRadius || !currentLocation) {
      setStatusMessage("🚨 Enter a name, radius, and ensure location is available!");
      return;
    }
    const safeZonesRef = ref(db, `safeZones/${user.uid}/${newZoneName}`);
    await set(safeZonesRef, {
      lat: currentLocation[0],
      lng: currentLocation[1],
      radius: Number(newZoneRadius),
    });
    setNewZoneName("");
    setNewZoneRadius("");
    setStatusMessage("✅ Safe zone created successfully!");
  };

  // Share location manually
  const shareLocation = async () => {
    if (!selectedGuardian) return setStatusMessage("🚨 No guardian selected!");
    try {
      const { lat, lng } = await getLocation();
      await push(ref(db, `alerts/${auth.currentUser.uid}`), {
        email: auth.currentUser.email,
        guardian: selectedGuardian,
        lat,
        lng,
        mapsLink: `https://www.google.com/maps?q=${lat},${lng}`,
        type: "Location Share",
        timestamp: new Date().toLocaleString(),
      });
      setStatusMessage("📍 Location shared successfully!");
    } catch (err) {
      setStatusMessage("🚨 Error sharing location: " + err.message);
    }
  };

  // Find Safe Route
  const handleSafeRoute = async () => {
    if (!destination || !currentLocation) {
      setStatusMessage("🚨 Enter a destination!");
      return;
    }
    setLoadingRoute(true);
    try {
      const geocodeResp = await axios.get("https://api.openrouteservice.org/geocode/search", {
        params: { api_key: ORS_API_KEY, text: destination, "boundary.country": "IN" },
      });
      if (!geocodeResp.data.features.length) {
        setStatusMessage("🚨 Destination not found in India!");
        setLoadingRoute(false);
        return;
      }
      const destCoords = geocodeResp.data.features[0].geometry.coordinates;
      const routeResp = await axios.post(
        "https://api.openrouteservice.org/v2/directions/foot-walking/geojson",
        { coordinates: [[currentLocation[1], currentLocation[0]], destCoords] },
        { headers: { Authorization: ORS_API_KEY, "Content-Type": "application/json" } }
      );

      if (routeResp.data.features?.length) {
        const coords = routeResp.data.features[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        setRoute(coords);
        setStatusMessage("✅ Safe route found!");
      } else {
        setRoute([]);
        setStatusMessage("🚨 No safe route found.");
      }
    } catch (err) {
      setStatusMessage("🚨 Error fetching route: " + err.message);
    }
    setLoadingRoute(false);
  };

  const isSafe = statusMessage.includes("✅");

  return (
    <div
      style={{
        width: "100%",
        backgroundColor: "white",
        padding: "2rem",
        borderRadius: "20px",
        boxShadow: "0 8px 30px rgba(0, 0, 0, 0.08)",
        textAlign: "center",
        marginBottom: "2rem",
      }}
    >
      <div
        style={{
          width: "100%",
          padding: "1rem",
          borderRadius: "12px",
          textAlign: "center",
          fontSize: "1.1rem",
          fontWeight: "600",
          color: isSafe ? "#056E3F" : "#B91C1C",
          backgroundColor: isSafe ? "#EAF6F0" : "#FDEAEA",
          border: `2px solid ${isSafe ? "#C8E6D3" : "#F7CACA"}`,
          marginBottom: "1.5rem",
        }}
      >
        {statusMessage}
      </div>

      {/* SOS Button */}
      <button
        onClick={shareLocation}
        style={{
          background: `linear-gradient(45deg, #FF69B4, #9370DB)`,
          color: "white",
          padding: "1rem 2rem",
          border: "none",
          borderRadius: "50%",
          fontSize: "1.2rem",
          fontWeight: "bold",
          cursor: "pointer",
          marginBottom: "1.5rem",
        }}
      >
        🚨 SOS
      </button>

      {/* Safe Route Form */}
      <div style={{ marginBottom: "1.5rem" }}>
        <input
          type="text"
          placeholder="Destination in India..."
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          style={{ padding: "0.8rem", width: "300px", borderRadius: "8px", border: "1px solid #D1D5DB" }}
        />
        <button
          onClick={handleSafeRoute}
          style={{
            marginLeft: "0.5rem",
            padding: "0.8rem 1rem",
            backgroundColor: "#9370DB",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          {loadingRoute ? "Finding..." : "Find Safe Route"}
        </button>
      </div>

      {/* Map Section */}
      {currentLocation && (
        <div style={{ height: "400px", marginBottom: "1rem" }}>
          <MapContainer
            center={currentLocation}
            zoom={14}
            style={{ height: "100%", width: "100%", borderRadius: "16px", border: "1px solid #D1D5DB" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={currentLocation} icon={customIcon} />
            {safeZones.map((zone) => (
              <Circle
                key={zone.name}
                center={[zone.lat, zone.lng]}
                radius={zone.radius}
                color="#9370DB"
                fillColor="#9370DB"
                fillOpacity={0.25}
              />
            ))}
            {route.length > 0 && <Polyline positions={route} color="#FF69B4" weight={5} />}
          </MapContainer>
        </div>
      )}

      {/* Safe Zone Creation */}
      <div>
        <input
          type="text"
          placeholder="Zone Name"
          value={newZoneName}
          onChange={(e) => setNewZoneName(e.target.value)}
          style={{ padding: "0.6rem", borderRadius: "6px", border: "1px solid #D1D5DB", marginRight: "0.5rem" }}
        />
        <input
          type="number"
          placeholder="Radius (m)"
          value={newZoneRadius}
          onChange={(e) => setNewZoneRadius(e.target.value)}
          style={{ padding: "0.6rem", borderRadius: "6px", border: "1px solid #D1D5DB", marginRight: "0.5rem" }}
        />
        <button
          onClick={addSafeZone}
          style={{ padding: "0.6rem 1rem", backgroundColor: "#9370DB", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
        >
          ➕ Add Zone
        </button>
      </div>
    </div>
  );
}
