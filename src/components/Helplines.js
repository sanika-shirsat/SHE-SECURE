// src/components/Helplines.js
import React, { useEffect } from "react";
import { ref, push } from "firebase/database";
import { db, auth } from "../firebase";

// Helpline data
const helplines = [
  { name: "Women's Helpline", number: "1091", description: "24/7 helpline for women in distress. All states have dedicated numbers.", icon: "📞" },
  { name: "Police Emergency", number: "100", description: "For all types of emergencies requiring immediate police assistance.", icon: "🚨" },
  { name: "National Commission for Women", number: "9811166665", description: "Provides support and legal advice to women facing domestic violence or other issues.", icon: "⚖️" },
  { name: "Childline India", number: "1098", description: "A free, 24-hour phone helpline for children in distress.", icon: "🧒" },
  { name: "Ambulance", number: "102", description: "For medical emergencies and ambulance services.", icon: "🚑" },
  { name: "Mental Health Helpline", number: "08046110007", description: "Provides free tele-counseling for mental health support.", icon: "🧠" },
];

// VoiceSOS component
const VoiceSOS = ({ guardianNumber }) => {
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript.trim().toUpperCase();
      console.log("Voice command:", transcript);

      if (transcript === "HELP" || transcript === "DANGER") {
        triggerSOS();
      }
    };

    recognition.onerror = (err) => console.error("Speech recognition error:", err);
    recognition.start();

    return () => recognition.stop();
  }, []);

  const triggerSOS = () => {
    if (!auth.currentUser || !guardianNumber) return alert("No guardian selected!");

    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      const sosRef = ref(db, `alerts/${auth.currentUser.uid}`);
      push(sosRef, {
        email: auth.currentUser.email,
        guardian: guardianNumber,
        lat: latitude,
        lng: longitude,
        mapsLink: `https://www.google.com/maps?q=${latitude},${longitude}`,
        type: "SOS",
        trigger: "Voice Command",
        timestamp: new Date().toLocaleString(),
      });
      alert("SOS triggered via voice!");
    });
  };

  return (
    <div style={{ textAlign: "center", margin: "1rem 0", color: "#FF69B4" }}>
      <p>Voice SOS activated. Say "HELP" or "DANGER" to alert your guardian.</p>
    </div>
  );
};

export default function Helplines({ selectedGuardian }) {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "2rem",
      backgroundColor: "#F4F6F8",
      minHeight: "100vh",
      fontFamily: "Poppins, sans-serif",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "900px",
        backgroundColor: "white",
        padding: "2.5rem",
        borderRadius: "20px",
        boxShadow: "0 8px 30px rgba(0, 0, 0, 0.08)",
        textAlign: "center",
      }}>
        <h2 style={{ color: "#6A0DAD", fontSize: "2.5rem", marginBottom: "2rem", fontWeight: "700" }}>
          🚨 Emergency Helplines
        </h2>
        <p style={{ color: "#4B5563", fontSize: "1.1rem", marginBottom: "2rem" }}>
          Quick access to important helplines across India. Stay safe.
        </p>

        {/* Voice SOS */}
        {selectedGuardian && <VoiceSOS guardianNumber={selectedGuardian} />}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1.5rem",
        }}>
          {helplines.map((helpline, index) => (
            <div key={index} style={{
              backgroundColor: "#F9FAFB",
              padding: "2rem",
              borderRadius: "15px",
              boxShadow: "0 4px 15px rgba(0, 0, 0, 0.05)",
              border: "1px solid #E5E7EB",
              textAlign: "center",
            }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>{helpline.icon}</div>
              <h3 style={{ color: "#6A0DAD", fontSize: "1.5rem", marginBottom: "0.5rem" }}>
                {helpline.name}
              </h3>
              <p style={{ color: "#4B5563", fontSize: "1rem" }}>{helpline.description}</p>
              <a href={`tel:${helpline.number}`} style={{
                display: "inline-block",
                marginTop: "1.5rem",
                padding: "0.8rem 1.5rem",
                background: "linear-gradient(45deg, #FF69B4, #9370DB)",
                color: "white",
                borderRadius: "10px",
                textDecoration: "none",
                fontWeight: "bold",
                boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
              }}>
                Call {helpline.number}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
