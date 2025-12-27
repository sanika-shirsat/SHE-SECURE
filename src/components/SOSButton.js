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

const SOSButton = ({ guardian }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const formatNumber = (num) => {
    if (!num) return null;
    return num.startsWith("+") ? num : "+91" + num.replace(/\D/g, "");
  };

  const handleSOSClick = async () => {
    if (!guardian?.name || !guardian?.number) {
      return alert("🚨 Please select a guardian first!");
    }
    if (!currentUser) {
      return alert("🚨 User not logged in yet. Please wait a moment.");
    }

    setLoading(true);

    try {
      const pos = await getLocation();
      const mapsLink = `https://www.google.com/maps?q=${pos.lat},${pos.lng}`;

      // Save SOS in Firebase
      await push(ref(db, `alerts/${currentUser.uid}`), {
        email: currentUser.email,
        guardianName: guardian.name,
        guardianNumber: guardian.number,
        lat: pos.lat,
        lng: pos.lng,
        mapsLink,
        type: "SOS",
        timestamp: new Date().toISOString(),
      });

      // Format number before sending to backend
      const formattedNumber = formatNumber(guardian.number);

      // Call backend
      const res = await axios.post("http://localhost:5000/send-sos", {
        guardianNumber: formattedNumber,
        guardianName: guardian.name,
        email: currentUser.email,
        mapsLink,
        type: "SOS",
      });

      if (res.data?.success) {
        alert("🚨 SOS sent successfully!");
      } else {
        alert("❌ SOS failed: " + (res.data?.error || "Unknown error"));
      }
    } catch (err) {
      console.error("SOS Error:", err);

      // Axios errors
      if (err.response?.data?.error) {
        alert("❌ SOS failed: " + err.response.data.error);
      } else if (err.message) {
        alert("❌ SOS failed: " + err.message);
      } else {
        alert("❌ SOS failed: Unknown error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSOSClick}
      disabled={!currentUser || loading}
      style={{
        width: "250px",
        height: "250px",
        borderRadius: "50%",
        backgroundColor: "#FF0000",
        color: "white",
        fontSize: "2.5rem",
        fontWeight: "bold",
        border: "none",
        cursor: currentUser && !loading ? "pointer" : "not-allowed",
        opacity: currentUser && !loading ? 1 : 0.6,
        boxShadow: "0 8px 30px rgba(255, 0, 0, 0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textTransform: "uppercase",
        letterSpacing: "2px",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      {loading ? "Sending..." : "SOS"}
    </button>
  );
};

export default SOSButton;
