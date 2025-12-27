// src/components/ManageSafeZones.js
import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { ref, onValue, set, remove } from "firebase/database";
import { MapContainer, TileLayer, Marker, Circle, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./ManageSafeZones.css"; // Make sure the CSS file is linked

// Custom marker icon for current location
const customIcon = L.icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  shadowSize: [41, 41],
});

// Custom marker icon for selected location
const selectedIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  shadowSize: [41, 41],
});

// Recenter map component
function RecenterMap({ latlng }) {
  const map = useMap();
  useEffect(() => {
    if (latlng?.length === 2) map.setView(latlng, map.getZoom(), { animate: true });
  }, [latlng, map]);
  return null;
}

// Component to handle map clicks
function MapClickHandler({ setSelectedLocation }) {
  useMapEvents({
    click: (e) => {
      setSelectedLocation([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

// Helper to get user location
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

// Sample predefined unsafe zones
const predefinedUnsafeZones = [
  // Navi Mumbai Zones (existing)
    { lat: 19.077, lng: 72.998, radius: 150, name: "Vashi Railway Station" },
  { lat: 19.075, lng: 73.004, radius: 150, name: "Inorbit Mall Vashi" },
  { lat: 19.072, lng: 73.004, radius: 150, name: "Raghuleela Mall Vashi" },
  { lat: 19.074, lng: 73.002, radius: 150, name: "Vashi Seaface / Mini Seashore" },
  { lat: 19.074, lng: 73.002, radius: 150, name: "Vashi Bus Depot" },
  { lat: 19.030, lng: 73.029, radius: 150, name: "CBD Belapur Railway Station" },
  { lat: 19.030, lng: 73.029, radius: 150, name: "Belapur CBD Sakal Bhavan Junction" },
  { lat: 19.033, lng: 73.025, radius: 150, name: "Nerul Railway Station" },
  { lat: 19.035, lng: 73.026, radius: 150, name: "Sanpada Railway Station" },
  { lat: 19.038, lng: 73.023, radius: 150, name: "Juinagar Railway Station" },
  { lat: 19.041, lng: 73.020, radius: 150, name: "Seawoods–Darave / Seawoods Grand Central" },
  { lat: 19.072, lng: 73.009, radius: 150, name: "Palm Beach Road Vashi Flyover" },
  { lat: 19.078, lng: 72.997, radius: 150, name: "Turbhe Bus Stand" },
  { lat: 19.138, lng: 73.025, radius: 150, name: "Airoli Bridge Entry" },
  { lat: 19.039, lng: 73.125, radius: 150, name: "Kharghar Railway Station" },
  { lat: 19.041, lng: 73.123, radius: 150, name: "Kharghar Central Park" },
  { lat: 19.045, lng: 73.128, radius: 150, name: "Kharghar Hills Sector 35" },
  { lat: 19.017, lng: 73.083, radius: 150, name: "Taloja MIDC" },
  { lat: 19.018, lng: 73.087, radius: 150, name: "Taloja Road Junction" },
  { lat: 19.019, lng: 73.089, radius: 150, name: "Taloja Phase II Pendhar" },
  { lat: 18.990, lng: 73.029, radius: 150, name: "Panvel Railway Station" },
  { lat: 18.991, lng: 73.030, radius: 150, name: "Panvel Bus Depot" },
  { lat: 18.987, lng: 73.035, radius: 150, name: "Kalamboli Signal" },
  { lat: 18.986, lng: 73.034, radius: 150, name: "Kalamboli MIDC" },
  { lat: 19.090, lng: 73.010, radius: 150, name: "Koparkhairane Sector Market" },
  { lat: 19.100, lng: 73.013, radius: 150, name: "Ghansoli Railway Station" },
  { lat: 19.102, lng: 73.015, radius: 150, name: "Rabale MIDC" },
  { lat: 19.138, lng: 73.025, radius: 150, name: "Airoli MIDC" },
  { lat: 19.041, lng: 73.020, radius: 150, name: "Seawoods Station Road" },
  { lat: 19.075, lng: 73.004, radius: 150, name: "Inorbit Mall Basement" },
  { lat: 19.067, lng: 73.005, radius: 150, name: "Digha Talao Market" },
  { lat: 19.027, lng: 73.029, radius: 150, name: "Khandeshwar Railway Station" },
  { lat: 18.993, lng: 73.034, radius: 150, name: "Mamnoli Ganapati Lane" },
  { lat: 19.045, lng: 73.128, radius: 150, name: "Sion–Panvel Highway Kharghar" },
  { lat: 19.038, lng: 73.023, radius: 150, name: "Juinagar Sector 25" },
  { lat: 19.041, lng: 73.020, radius: 150, name: "Seawoods Flyover" },
  { lat: 19.077, lng: 72.998, radius: 150, name: "Vashi Railway Footbridge" },
  { lat: 19.078, lng: 72.997, radius: 150, name: "Turbhe–Vashi Industrial Area" },
  { lat: 19.031, lng: 73.029, radius: 150, name: "CIDCO Exhibition Centre" },
  { lat: 19.039, lng: 73.019, radius: 150, name: "Sagar Vihar Seawoods" },
  { lat: 19.030, lng: 73.029, radius: 150, name: "NMMC Head Office Belapur" },
  { lat: 19.041, lng: 73.123, radius: 150, name: "Palm Beach Road Kharghar" },
  { lat: 19.040, lng: 73.124, radius: 150, name: "CIDCO Park Sector 36" },
  { lat: 19.041, lng: 73.020, radius: 150, name: "Seawoods Residences" },
  { lat: 19.038, lng: 73.023, radius: 150, name: "Juinagar Auto Stand" },
  { lat: 19.078, lng: 72.997, radius: 150, name: "Turbhe Railway Station" },
  { lat: 18.989, lng: 73.030, radius: 150, name: "APMC Market" },
  { lat: 18.990, lng: 73.029, radius: 150, name: "Old Panvel Market" },
  { lat: 19.041, lng: 73.123, radius: 150, name: "CIDCO Kharghar Sector 20" },
  { lat: 19.041, lng: 73.124, radius: 150, name: "Palm Beach Road Sanpada" },
  // Mumbai Zones
  { lat: 18.940, lng: 72.835, radius: 150, name: "Chhatrapati Shivaji Maharaj Terminus (CSMT)" },
  { lat: 18.920, lng: 72.820, radius: 150, name: "Churchgate Station" },
  { lat: 18.940, lng: 72.820, radius: 150, name: "Marine Drive" },
  { lat: 18.922, lng: 72.830, radius: 150, name: "Gateway of India" },
  { lat: 18.910, lng: 72.820, radius: 150, name: "Colaba Causeway" },
  { lat: 18.952, lng: 72.825, radius: 150, name: "Girgaon Chowpatty" },
  { lat: 18.960, lng: 72.835, radius: 150, name: "Crawford Market" },
  { lat: 18.978, lng: 72.833, radius: 150, name: "Byculla Station" },
  { lat: 18.982, lng: 72.830, radius: 150, name: "Chinchpokli Station" },
  { lat: 18.976, lng: 72.825, radius: 150, name: "Mumbai Central Station" },
  { lat: 18.982, lng: 72.828, radius: 150, name: "Mahalaxmi Station" },
  { lat: 18.992, lng: 72.825, radius: 150, name: "Lower Parel Station" },
  { lat: 19.010, lng: 72.840, radius: 150, name: "Dadar Station" },
  { lat: 19.000, lng: 72.850, radius: 150, name: "Dharavi 60 Feet Road" },
  { lat: 19.020, lng: 72.830, radius: 150, name: "Mahim Causeway" },
  // … Add all other zones similarly (Western Suburbs, Central Suburbs, Harbour Line & Eastern, Outskirts)
];

export default function ManageSafeZones({ user }) {
  const [unsafeZones, setUnsafeZones] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [newZoneName, setNewZoneName] = useState("");
  const [newZoneRadius, setNewZoneRadius] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Push predefined zones to Firebase
  useEffect(() => {
    if (!user) return;
    predefinedUnsafeZones.forEach((zone) => {
      if (zone.lat !== undefined && zone.lng !== undefined) {
        const zoneRef = ref(db, `unsafeZones/${user.uid}/${zone.name}`);
        set(zoneRef, zone);
      }
    });
  }, [user]);

  // Fetch user-added unsafe zones
  useEffect(() => {
    if (!user) return;
    const unsafeZonesRef = ref(db, `unsafeZones/${user.uid}`);
    const unsubscribe = onValue(unsafeZonesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const zonesList = Object.entries(data)
          .map(([name, zone]) => ({ name, ...zone }))
          .filter(zone => zone.lat !== undefined && zone.lng !== undefined);
        setUnsafeZones(zonesList);
      } else {
        setUnsafeZones([]);
      }
    });
    return () => unsubscribe();
  }, [user]);

  // Fetch current location once on component load
  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const loc = await getLocation();
        setCurrentLocation([loc.lat, loc.lng]);
        setSelectedLocation([loc.lat, loc.lng]);
      } catch (err) {
        console.error("Location error:", err);
        setStatusMessage("⚠ Unable to get current location.");
      }
    };
    fetchLocation();
  }, []);

  // Add new unsafe zone
  const addUnsafeZone = async () => {
    if (!newZoneName || !newZoneRadius || !selectedLocation) {
      setStatusMessage("🚨 Please enter a name, radius, and click on the map to select a location.");
      return;
    }

    const unsafeZonesRef = ref(db, `unsafeZones/${user.uid}/${newZoneName}`);
    try {
      await set(unsafeZonesRef, {
        lat: selectedLocation[0],
        lng: selectedLocation[1],
        radius: Number(newZoneRadius),
      });
      setNewZoneName("");
      setNewZoneRadius("");
      setSelectedLocation(null); // Reset the selected location marker
      setStatusMessage("✅ Unsafe zone added successfully!");
    } catch (error) {
      setStatusMessage("❌ Failed to add unsafe zone: " + error.message);
    }
  };

  // Delete unsafe zone
  const deleteUnsafeZone = async (zoneName) => {
    if (!window.confirm(`Are you sure you want to delete "${zoneName}"?`)) return;
    const zoneRef = ref(db, `unsafeZones/${user.uid}/${zoneName}`);
    try {
      await remove(zoneRef);
      setStatusMessage(`🗑️ Unsafe zone "${zoneName}" deleted.`);
    } catch (error) {
      setStatusMessage("❌ Failed to delete unsafe zone: " + error.message);
    }
  };

  return (
    <div className="manage-safe-zones-container">
      <h2>⚠️ Manage Unsafe Zones</h2>
      {statusMessage && <div style={{ marginBottom: "1rem", color: "#FF69B4" }}>{statusMessage}</div>}

      <p style={{ color: "#CCCCCC", textAlign: "center", marginBottom: "1rem" }}>
        **Click on the map to place a red marker, then fill in the details below.**
      </p>

      <div className="controls">
        <label>
          Zone Name
          <input
            type="text"
            value={newZoneName}
            onChange={(e) => setNewZoneName(e.target.value)}
            placeholder="Enter zone name"
          />
        </label>
        <label>
          Radius (meters)
          <input
            type="number"
            value={newZoneRadius}
            onChange={(e) => setNewZoneRadius(e.target.value)}
            placeholder="Radius in meters"
          />
        </label>
        <button className="add-zone-btn" onClick={addUnsafeZone}>➕ Add Unsafe Zone</button>
      </div>

      {currentLocation?.length === 2 && (
        <div style={{ height: "500px", marginBottom: "2rem" }}>
          <MapContainer center={currentLocation} zoom={14} style={{ height: "100%", borderRadius: "12px" }} key={currentLocation.join(",")}>
            <RecenterMap latlng={currentLocation} />
            <MapClickHandler setSelectedLocation={setSelectedLocation} />
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={currentLocation} icon={customIcon} />
            {selectedLocation && (
              <Marker position={selectedLocation} icon={selectedIcon} />
            )}
            {unsafeZones.map((zone) => (
              <Circle
                key={zone.name}
                center={[zone.lat, zone.lng]}
                radius={zone.radius}
                color="#FF69B4"
                fillColor="#FF69B4"
                fillOpacity={0.25}
              />
            ))}
          </MapContainer>
        </div>
      )}

      <h2>Existing Unsafe Zones</h2>
      {unsafeZones.length === 0 ? (
        <p style={{ textAlign: "center", color: "#ccc" }}>No unsafe zones added yet.</p>
      ) : (
        <ul>
          {unsafeZones.map((zone) => (
            <li key={zone.name}>
              {zone.name} ({zone.radius} m)
              <button onClick={() => deleteUnsafeZone(zone.name)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}