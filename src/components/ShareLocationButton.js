import React, { useState, useEffect } from "react";
import { db, auth } from "../firebase";
import { ref, push } from "firebase/database";
import axios from "axios";

const getLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject("Geolocation not supported.");
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      (err) => reject(err.message),
      { enableHighAccuracy: true }
    );
  });

const ShareLocationLink = ({ guardian }) => {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleShareLocation = async (e) => {
    e.preventDefault();

    if (!guardian?.name || !guardian?.number) {
      return alert("📍 Please select a guardian first!");
    }
    if (!currentUser) {
      return alert("📍 User not logged in yet. Please wait a moment.");
    }

    try {
      const pos = await getLocation();
      const mapsLink = `https://www.google.com/maps?q=${pos.lat},${pos.lng}`;

      // Save in Firebase
      await push(ref(db, `alerts/${currentUser.uid}`), {
        email: currentUser.email,
        guardianName: guardian.name,
        guardianNumber: guardian.number,
        lat: pos.lat,
        lng: pos.lng,
        mapsLink,
        type: "Location",
        timestamp: new Date().toLocaleString(),
      });

      // ✅ Fixed backend endpoint
      const res = await axios.post("http://localhost:5000/send-location", {
        guardianNumber: guardian.number,
        guardianName: guardian.name,
        email: currentUser.email,
        mapsLink,
        type: "Location",
      });

      if (res.data.success) {
        alert("✅ Location shared successfully!");
      } else {
        alert("❌ Failed: " + (res.data.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Location Error:", err);
      alert("❌ Location share failed: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <a href="#" onClick={handleShareLocation} style={{ color: "blue", fontWeight: "bold" }}>
      Share Location
    </a>
  );
};

export default ShareLocationLink;
