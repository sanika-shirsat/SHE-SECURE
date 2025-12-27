import React, { useState, useEffect } from "react";
import { db } from "../firebase";
import { ref, onValue, push, set, get } from "firebase/database";
import { Link } from "react-router-dom";
import SOSButton from "./SOSButton";
import FakeCall from "./FakeCall";
import SafetyChatbot from "./SafetyChatbot";
import VoiceSOS from "./VoiceSOS";
import OfflineSMS from "../offlineSMS";
import { isInsideAnySafeZone } from "../utils/getDistance";
import axios from "axios";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Circle, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

// -------------------- Constants --------------------
const customIcon = L.icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  shadowSize: [41, 41],
});

// IMPORTANT: Move this to a .env file for production!
const ORS_API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6Ijc3YTY1NjE1MmFjYjQ0YWRkMWQ3YzI0OWFkIiwiaCI6Im11cm11cjY0In0=";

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
  { lat: 18.5204, lng: 73.8567, radius: 200, name: "Shivajinagar Bus Stand" },
  { lat: 18.5319, lng: 73.8766, radius: 150, name: "Pune Railway Station" },
  { lat: 18.5330, lng: 73.8430, radius: 100, name: "FC Road, Crowded Evening" },
  { lat: 18.5168, lng: 73.8565, radius: 120, name: "Koregaon Park Lane 6" },
  { lat: 18.5205, lng: 73.8480, radius: 150, name: "Deccan Gymkhana Street" },
  { lat: 18.5550, lng: 73.8900, radius: 200, name: "Pimpri Industrial Area" },
  { lat: 18.5680, lng: 73.8050, radius: 150, name: "Bhosari Flyover Dark Street" },
  // -------------------- Thane --------------------
  { lat: 19.2183, lng: 72.9781, radius: 180, name: "Thane Railway Station" },
  { lat: 19.2210, lng: 72.9785, radius: 150, name: "Thane Bus Depot" },
  { lat: 19.2195, lng: 72.9770, radius: 150, name: "Viviana Mall Car Parking" },
  { lat: 19.2160, lng: 72.9775, radius: 100, name: "Upvan Lake Parking Area" },
  { lat: 19.2340, lng: 72.9750, radius: 120, name: "Thane West Market" },
  // -------------------- Nashik --------------------
  { lat: 19.9975, lng: 73.7898, radius: 150, name: "Nashik Road Railway Station" },
  { lat: 19.9972, lng: 73.7905, radius: 100, name: "Panchavati Crowded Area" },
  { lat: 19.9965, lng: 73.7910, radius: 120, name: "Trimbakeshwar Road Dark Street" },
  { lat: 19.9890, lng: 73.7800, radius: 180, name: "Mahatma Gandhi Chowk Market" },
  // -------------------- Aurangabad --------------------
  { lat: 19.8762, lng: 75.3433, radius: 150, name: "Aurangabad Railway Station" },
  { lat: 19.8765, lng: 75.3240, radius: 120, name: "Himayat Bagh Entry" },
  { lat: 19.8800, lng: 75.3260, radius: 200, name: "Bibi Ka Maqbara Outer Road" },
  { lat: 19.8830, lng: 75.3300, radius: 150, name: "Aurangabad Old City Market" },
  // -------------------- Kolhapur --------------------
  { lat: 16.7050, lng: 74.2433, radius: 150, name: "Kolhapur City Bus Stand" },
  { lat: 16.7060, lng: 74.2420, radius: 120, name: "Shahu Market Lane" },
  { lat: 16.7100, lng: 74.2450, radius: 100, name: "Ichalkaranji Road Dark Street" },
  // -------------------- Nagpur --------------------
  { lat: 21.1458, lng: 79.0882, radius: 180, name: "Nagpur Railway Station" },
  { lat: 21.1470, lng: 79.0900, radius: 120, name: "Futala Lake Road" },
  { lat: 21.1460, lng: 79.0890, radius: 150, name: "Nagpur City Police HQ vicinity" },
  { lat: 21.1400, lng: 79.0800, radius: 100, name: "Sitabuldi Market" },
  // -------------------- Solapur --------------------
  { lat: 17.6599, lng: 75.9064, radius: 150, name: "Solapur Railway Station" },
  { lat: 17.6620, lng: 75.9050, radius: 120, name: "Solapur City Market" },
  // -------------------- Amravati --------------------
  { lat: 20.9333, lng: 77.7500, radius: 150, name: "Amravati Railway Station" },
  { lat: 20.9360, lng: 77.7520, radius: 120, name: "Balaji Temple Street" },
  // -------------------- Akola --------------------
  { lat: 20.7019, lng: 77.0043, radius: 150, name: "Akola Railway Station" },
  { lat: 20.7030, lng: 77.0050, radius: 100, name: "Akola Main Market" },
  // -------------------- Jalgaon --------------------
  { lat: 21.0076, lng: 75.5628, radius: 150, name: "Jalgaon Railway Station" },
  { lat: 21.0085, lng: 75.5610, radius: 120, name: "Jalgaon City Market" },
  // -------------------- Raigad District --------------------
  { lat: 18.9900, lng: 73.2000, radius: 200, name: "Alibaug Jetty / Crowded Ferry Area" },
  { lat: 18.9330, lng: 73.1800, radius: 150, name: "Revdanda Beach Entrance" },
  // -------------------- Latur --------------------
  { lat: 18.4080, lng: 76.5690, radius: 120, name: "Latur Railway Station" },
  { lat: 18.4070, lng: 76.5700, radius: 100, name: "Latur City Market" },
  // -------------------- Satara --------------------
  { lat: 17.6800, lng: 73.9900, radius: 120, name: "Satara Railway Station" },
  { lat: 17.6820, lng: 73.9880, radius: 100, name: "Satara Main Market" },
  { lat: 19.0650, lng: 72.8850, radius: 120, name: "Chembur Industrial Area" },
  { lat: 19.0700, lng: 72.9000, radius: 100, name: "Govandi Railway Station Surroundings" },
  { lat: 19.0950, lng: 72.9050, radius: 150, name: "Mankhurd Bus Depot" },
  { lat: 19.0800, lng: 72.8700, radius: 120, name: "Kurla East Lanes" },
  { lat: 19.0850, lng: 72.8650, radius: 150, name: "Sion Industrial Streets" },
  { lat: 19.0300, lng: 72.8500, radius: 100, name: "Cotton Green Railway Yard" },
  { lat: 19.0200, lng: 72.8400, radius: 120, name: "Wadala East Lanes" },
  { lat: 19.0400, lng: 72.8300, radius: 150, name: "Mazgaon Inner Lanes" },
  // Pune
  { lat: 18.5250, lng: 73.8550, radius: 100, name: "Shaniwar Peth Dark Lanes" },
  { lat: 18.5350, lng: 73.8600, radius: 150, name: "Fergusson College Road Isolated Areas" },
  { lat: 18.5400, lng: 73.8650, radius: 120, name: "Swargate Bus Stop Surroundings" },
  { lat: 18.5500, lng: 73.8700, radius: 100, name: "Kasba Peth Inner Lanes" },
  { lat: 18.5650, lng: 73.8800, radius: 150, name: "Bopodi Industrial Streets" },
  { lat: 18.5200, lng: 73.8450, radius: 120, name: "Sadashiv Peth Alleyways" },
  { lat: 18.5300, lng: 73.8500, radius: 100, name: "Parvati Hills Back Lanes" },
  // Thane & Navi Mumbai
  { lat: 19.2300, lng: 72.9750, radius: 150, name: "Kalwa Railway Station Surroundings" },
  { lat: 19.2250, lng: 72.9800, radius: 120, name: "Mumbra Dark Streets" },
  { lat: 19.2150, lng: 72.9770, radius: 100, name: "Hiranandani Estate Night Lanes" },
  { lat: 19.2280, lng: 72.9800, radius: 150, name: "Kopri Market Area" },
  // Nashik
  { lat: 19.9900, lng: 73.7800, radius: 150, name: "Old Nashik Market Lanes" },
  { lat: 19.9950, lng: 73.7850, radius: 120, name: "Shivaji Chowk Inner Lanes" },
  { lat: 19.9980, lng: 73.7900, radius: 100, name: "Gangapur Road Isolated Streets" },
  // Nagpur
  { lat: 21.1400, lng: 79.0900, radius: 150, name: "Ramdaspeth Inner Lanes" },
  { lat: 21.1450, lng: 79.0850, radius: 120, name: "Sitabuldi Night Streets" },
  { lat: 21.1500, lng: 79.0920, radius: 100, name: "Futala Lake Outer Streets" },
  // Aurangabad
  { lat: 19.8800, lng: 75.3200, radius: 150, name: "CIDCO Market Lanes" },
  { lat: 19.8850, lng: 75.3280, radius: 120, name: "New Bus Stand Surroundings" },
  // Kolhapur
  { lat: 16.7055, lng: 74.2435, radius: 120, name: "Koparde Market Lanes" },
  { lat: 16.7100, lng: 74.2470, radius: 100, name: "Shivaji Circle Isolated Streets" },
  // Solapur
  { lat: 17.6610, lng: 75.9060, radius: 120, name: "Uran Islampura Streets" },
  { lat: 17.6625, lng: 75.9045, radius: 100, name: "Solapur Market Area Lanes" },
  // Amravati
  { lat: 20.9350, lng: 77.7510, radius: 100, name: "Civil Lines Inner Streets" },
  // Raigad
  { lat: 18.9850, lng: 73.2050, radius: 150, name: "Rewas Jetty Isolated Area" },
  // Latur
  { lat: 18.4050, lng: 76.5680, radius: 100, name: "Station Road Inner Lanes" },
  // Satara
  { lat: 17.6820, lng: 73.9850, radius: 120, name: "Patil Market Alleyways" },
  // Additional cities
  // Nashik outskirts
  { lat: 19.9700, lng: 73.7900, radius: 150, name: "Sinnar Industrial Zone" },
  { lat: 19.9750, lng: 73.7920, radius: 120, name: "Pandav Lanes" },
  // Pune outskirts
  { lat: 18.5550, lng: 73.8800, radius: 150, name: "Chinchwad Dark Streets" },
  { lat: 18.5700, lng: 73.8200, radius: 120, name: "Bhosari Industrial Alleys" },
  // Nagpur outskirts
  { lat: 21.1500, lng: 79.0950, radius: 150, name: "Wardhaman Nagar Streets" },
  // Kolhapur outskirts
  { lat: 16.7150, lng: 74.2500, radius: 100, name: "Ichalkaranji Lane Streets" },
  // Aurangabad outskirts
  { lat: 19.8900, lng: 75.3350, radius: 150, name: "Kailashnagar Dark Lanes" },
  // Raigad outskirts
  { lat: 18.9400, lng: 73.1850, radius: 150, name: "Murud Jetty Area" },
  // Latur outskirts
  { lat: 18.4100, lng: 76.5700, radius: 100, name: "Hingoli Road Lanes" },
  // Additional Thane/Navi Mumbai
  { lat: 19.2250, lng: 72.9750, radius: 150, name: "Wagle Estate Industrial Zone" },
  { lat: 19.2300, lng: 72.9800, radius: 120, name: "Majiwada Back Lanes" },
  // Pune more
  { lat: 18.5200, lng: 73.8500, radius: 150, name: "Camp Area Alleyways" },
  { lat: 18.5250, lng: 73.8600, radius: 120, name: "Shivajinagar Inner Lanes" }
];

// -------------------- Helpers --------------------
async function pushPredefinedZonesToFirebase(userId) {
  const unsafeRef = ref(db, `unsafeZones/${userId}`);
  const snapshot = await get(unsafeRef);
  if (!snapshot.exists()) {
    predefinedUnsafeZones.forEach((zone) => {
      const zoneRef = ref(db, `unsafeZones/${userId}/${zone.name}`);
      set(zoneRef, zone);
    });
  }
}

function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat !== null && lng !== null) {
      map.setView([lat, lng], map.getZoom());
    }
  }, [lat, lng, map]);
  return null;
}

const zoneToPolygon = (zone, numPoints = 12) => {
  const coords = [];
  for (let i = 0; i < numPoints; i++) {
    const angle = (2 * Math.PI * i) / numPoints;
    const dx = (zone.radius * Math.cos(angle)) / 111320;
    const dy = (zone.radius * Math.sin(angle)) / (111320 * Math.cos(zone.lat * Math.PI / 180));
    coords.push([zone.lng + dy, zone.lat + dx]);
  }
  coords.push(coords[0]);
  return coords;
};

// -------------------- Home Component --------------------
export default function Home({ user }) {
  const [guardians, setGuardians] = useState([]);
  const [selectedGuardian, setSelectedGuardian] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState("");
  const [unsafeZones, setUnsafeZones] = useState([]);
  const [route, setRoute] = useState([]);
  const [statusMessage, setStatusMessage] = useState("Fetching your location...");
  const [lastSOS, setLastSOS] = useState(0);

  // -------------------- Push predefined zones once --------------------
  useEffect(() => {
    if (user) pushPredefinedZonesToFirebase(user.uid);
  }, [user]);

  // -------------------- Fetch guardians --------------------
  useEffect(() => {
    if (!user) return;
    const guardiansRef = ref(db, `guardians/${user.uid}`);
    const unsubscribe = onValue(guardiansRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, g]) => ({ id, ...g }));
        setGuardians(list);
        if (list.length > 0) setSelectedGuardian(list[0].number);
      } else {
        setGuardians([]);
        setSelectedGuardian("");
      }
    });
    return () => unsubscribe();
  }, [user]);

  // -------------------- Fetch unsafe zones --------------------
  useEffect(() => {
    if (!user) return;
    const unsafeRef = ref(db, `unsafeZones/${user.uid}`);
    const unsubscribe = onValue(unsafeRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([name, zone]) => ({ name, ...zone }));
        setUnsafeZones(list);
      } else {
        setUnsafeZones([]);
      }
    });
    return () => unsubscribe();
  }, [user]);

  // -------------------- Watch user location --------------------
  useEffect(() => {
    if (!navigator.geolocation) {
      setStatusMessage("Geolocation not supported by your browser!");
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCurrentLocation([latitude, longitude]);

        const allZones = [...unsafeZones, ...predefinedUnsafeZones];
        const inUnsafe = allZones.find((zone) => isInsideAnySafeZone(latitude, longitude, [zone]));

        if (inUnsafe) {
          setStatusMessage(`⚠ You are inside unsafe zone: ${inUnsafe.name}`);
        } else {
          setStatusMessage("✅ You are currently in a safe area.");
        }

        // Auto SOS if inside unsafe zone
        if (inUnsafe && selectedGuardian && Date.now() - lastSOS > 60000 && user) {
          const guardianObj = guardians.find((g) => g.number === selectedGuardian);
          const sosRef = ref(db, `alerts/${user.uid}`);
          push(sosRef, {
            email: user.email,
            guardianName: guardianObj?.name || "Guardian",
            guardianNumber: guardianObj?.number || selectedGuardian,
            lat: latitude,
            lng: longitude,
            mapsLink: `https://www.google.com/maps?q=$${latitude},${longitude}`,
            type: "SOS",
            trigger: "Unsafe Zone",
            timestamp: new Date().toLocaleString(),
          });
          setLastSOS(Date.now());
        }
      },
      (err) => {
        console.error("Location error:", err);
        setStatusMessage("🚨 Location not available. Please enable location services.");
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [unsafeZones, selectedGuardian, lastSOS, user, guardians]);

  // -------------------- Safe Route --------------------
  const handleSafeRoute = async () => {
    if (!destination || !currentLocation || currentLocation.length !== 2) {
      setStatusMessage("🚨 Please enter a destination and ensure your location is available!");
      return;
    }
    setStatusMessage("🔄 Finding safe route...");
    setRoute([]);
    try {
      // Geocoding to get destination coordinates
      const geoResp = await axios.get("https://api.openrouteservice.org/geocode/search", {
        params: { api_key: ORS_API_KEY, text: destination, "boundary.country": "IN" },
      });

      if (!geoResp.data.features || geoResp.data.features.length === 0) {
        setStatusMessage("🚨 Destination not found!");
        return;
      }
      const destCoords = geoResp.data.features[0].geometry.coordinates;

      // Filter and validate unsafe zones before converting to polygons
      const validUnsafeZones = unsafeZones.filter(zone => zone.lat && zone.lng && zone.radius);
      const avoidPolygons = validUnsafeZones.map((zone) => zoneToPolygon(zone));

      // Get safe route from OpenRouteService
      const routeResp = await axios.post(
        "https://api.openrouteservice.org/v2/directions/foot-walking/geojson",
        {
          coordinates: [[currentLocation[1], currentLocation[0]], destCoords],
          options: {
            avoid_polygons: { type: "MultiPolygon", coordinates: [avoidPolygons] }
          },
        },
        { headers: { Authorization: ORS_API_KEY, "Content-Type": "application/json" } }
      );

      const coords = routeResp.data.features[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      setRoute(coords);
      setStatusMessage("✅ Safe route found!");
    } catch (err) {
      console.error("Route finding error:", err);
      setStatusMessage("🚨 Error finding safe route! Please try again later.");
    }
  };

  const isSafe = statusMessage.includes("✅");
  const isReadyToShare = user && selectedGuardian && currentLocation && guardians.length > 0;

  // -------------------- JSX --------------------
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "2rem", backgroundColor: "#000", minHeight: "100vh", fontFamily: "Poppins, sans-serif", color: "#fff" }}>
      {selectedGuardian && currentLocation && <VoiceSOS selectedGuardian={selectedGuardian} currentLocation={currentLocation} />}

      <div style={{ width: "100%", maxWidth: "1200px", display: "flex", flexDirection: "column", alignItems: "center", gap: "2rem" }}>
        {/* Status */}
        <div style={{ width: "100%", padding: "1rem 2rem", borderRadius: "12px", textAlign: "center", fontSize: "1.1rem", fontWeight: "600", backgroundColor: "#1a1a1a", border: `2px solid ${isSafe ? "#006600" : "#FF3333"}`, color: isSafe ? "#00FF00" : "#FF3333" }}>
          {statusMessage}
        </div>

        {/* SOS Button */}
        <div style={{ display: "flex", justifyContent: "center", width: "100%", padding: "2rem 0" }}>
          <SOSButton guardian={guardians.find(g => g.number === selectedGuardian)} currentLocation={currentLocation} user={user} />
        </div>

        {/* Action Boxes */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem", width: "100%" }}>
          {/* Share Location */}
          <div
            onClick={async () => {
              if (!isReadyToShare) {
                setStatusMessage("🚨 Wait until everything is ready! Make sure you have added a guardian and your location is available.");
                return;
              }
              const guardianObj = guardians.find(g => g.number === selectedGuardian);
              const mapsLink = `https://www.google.com/maps?q=$${currentLocation[0]},${currentLocation[1]}`;
              const locRef = ref(db, `alerts/${user.uid}`);
              try {
                await push(locRef, {
                  email: user.email,
                  guardianName: guardianObj.name,
                  guardianNumber: guardianObj.number,
                  lat: currentLocation[0],
                  lng: currentLocation[1],
                  mapsLink,
                  type: "Location Share",
                  timestamp: new Date().toLocaleString(),
                });
                setStatusMessage(`📍 Location shared to ${guardianObj.name}!`);
              } catch (err) {
                console.error(err);
                setStatusMessage("🚨 Failed to share location!");
              }
            }}
            style={{ ...boxStyle, opacity: isReadyToShare ? 1 : 0.5, cursor: isReadyToShare ? "pointer" : "not-allowed" }}
          >
            <h3 style={boxTitleStyle}>📍 Share Location</h3>
            <p style={boxDescStyle}>Send a live link to your guardian.</p>
          </div>

          {/* Other action boxes */}
          <Link to="/profile" style={linkStyle}>
            <div style={boxStyle}>
              <h3 style={boxTitleStyle}>👤 My Profile</h3>
              <p style={boxDescStyle}>View and edit your personal information.</p>
            </div>
          </Link>
          <Link to="/manage-guardian" style={linkStyle}>
            <div style={boxStyle}>
              <h3 style={boxTitleStyle}>👥 Guardians</h3>
              <p style={boxDescStyle}>Manage your emergency contacts.</p>
            </div>
          </Link>
          <Link to="/helplines" style={linkStyle}>
            <div style={boxStyle}>
              <h3 style={boxTitleStyle}>🚨 Helplines</h3>
              <p style={boxDescStyle}>Find and contact emergency services.</p>
            </div>
          </Link>
          <Link to="/safety-tips" style={linkStyle}>
            <div style={boxStyle}>
              <h3 style={boxTitleStyle}>💡 Safety Tips</h3>
              <p style={boxDescStyle}>Read quick tips to stay safe.</p>
            </div>
          </Link>
          <Link to="/womens-law" style={linkStyle}>
            <div style={boxStyle}>
              <h3 style={boxTitleStyle}>⚖️ Women's Law</h3>
              <p style={boxDescStyle}>Learn about your legal rights and protections.</p>
            </div>
          </Link>
          <div style={boxStyle}>
            <h3 style={boxTitleStyle}>📞 Fake Call</h3>
            <p style={boxDescStyle}>Trigger a fake call to escape unsafe situations.</p>
            <FakeCall />
          </div>
          <div style={boxStyle}>
            <h3 style={boxTitleStyle}>📵 Offline SOS</h3>
            <p style={boxDescStyle}>Send an emergency SMS when you have no internet.</p>
            <OfflineSMS
              guardians={guardians}
              currentLocation={currentLocation}
              user={user}
            />
          </div>
        </div>

        {/* Map */}
        <div style={{ width: "100%", backgroundColor: "#1a1a1a", padding: "2.5rem", borderRadius: "20px", boxShadow: "0 8px 30px rgba(255,255,255,0.05)", textAlign: "center", marginTop: "2rem" }}>
          <h2 style={titleStyle}>🗺️ Unsafe Zones & Safe Route</h2>
          <div style={inputContainerStyle}>
            <input type="text" placeholder="Enter destination in India..." value={destination} onChange={(e) => setDestination(e.target.value)} style={inputStyle} />
            <button onClick={handleSafeRoute} style={routeButtonStyle}>🚦 Find Safe Route</button>
          </div>

          {/* Conditional rendering for the map */}
          {currentLocation ? (
            <div style={{ height: "400px", marginBottom: "1rem", marginTop: "1rem" }}>
              <MapContainer key={currentLocation.join(",")} center={currentLocation} zoom={14} style={mapStyle}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Marker key={`current-${currentLocation[0]}-${currentLocation[1]}`} position={currentLocation} icon={customIcon} />

                {[...unsafeZones, ...predefinedUnsafeZones].filter(zone => zone.lat && zone.lng).map((zone, idx) => (
                  <Circle key={`${zone.name}-${zone.lat}-${zone.lng}-${idx}`} center={[zone.lat, zone.lng]} radius={zone.radius} color="#FF3333" fillColor="#FF3333" fillOpacity={0.25} />
                ))}

                {route.length > 0 && <Polyline key={`safe-route-${Date.now()}`} positions={route} color="#00C851" weight={5} />}
                <RecenterMap lat={currentLocation[0]} lng={currentLocation[1]} />
              </MapContainer>
            </div>
          ) : (
            <div style={{ height: "400px", display: "flex", justifyContent: "center", alignItems: "center", fontSize: "1.2rem", color: "#FF69B4" }}>
              {statusMessage}
            </div>
          )}
        </div>
      </div>

      <SafetyChatbot />
    </div>
  );
}

// -------------------- Styles --------------------
const boxStyle = { backgroundColor: "#1a1a1a", padding: "2rem", borderRadius: "20px", boxShadow: "0 8px 30px rgba(255,255,255,0.05)", textAlign: "center", cursor: "pointer", minHeight: "220px", display: "flex", flexDirection: "column", justifyContent: "space-between", color: "#fff" };
const boxTitleStyle = { color: "#FF69B4", fontSize: "1.5rem", marginBottom: "0.5rem" };
const boxDescStyle = { color: "#CCCCCC" };
const titleStyle = { color: "#FF69B4", fontSize: "1.8rem", marginBottom: "1.5rem", fontWeight: "600" };
const inputContainerStyle = { display: "flex", justifyContent: "center", alignItems: "center", gap: "1rem", flexDirection: "column", marginBottom: "2rem" };
const inputStyle = { padding: "1rem", borderRadius: "8px", border: "1px solid #555", width: "100%", maxWidth: "400px", backgroundColor: "#333", color: "#fff" };
const routeButtonStyle = { background: "#FF69B4", color: "#fff", padding: "1rem 2rem", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", transition: "all 0.3s ease" };
const mapStyle = { height: "100%", width: "100%", borderRadius: "16px", border: "1px solid #555" };
const linkStyle = { textDecoration: "none" };