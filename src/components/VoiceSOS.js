// src/components/VoiceSOS.js
import React, { useEffect, useState } from "react";
import { ref, push } from "firebase/database";
import { db, auth } from "../firebase";

const VoiceSOS = ({ guardianNumber }) => {
  const [listening, setListening] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support speech recognition");
      return;
    }

    const recog = new SpeechRecognition();
    recog.continuous = true;
    recog.interimResults = false;
    recog.lang = "en-US";

    recog.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript
        .trim()
        .toUpperCase();
      console.log("Heard:", transcript);

      if (transcript.includes("HELP") || transcript.includes("DANGER")) {
        triggerSOS();
      }
    };

    recog.onerror = (err) => console.error("Speech recognition error:", err);

    recog.onend = () => {
      if (listening) {
        console.log("Restarting recognition...");
        recog.start();
      }
    };

    setRecognition(recog);
  }, [listening]);

  const startListening = () => {
    if (recognition && !listening) {
      recognition.start();
      setListening(true);
    }
  };

  const stopListening = () => {
    if (recognition && listening) {
      recognition.stop();
      setListening(false);
    }
  };

  const triggerSOS = () => {
    if (!auth.currentUser || !guardianNumber)
      return alert("No guardian selected!");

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
      alert("🚨 SOS triggered via voice!");
    });
  };

  return (
    <div style={{ textAlign: "center", margin: "1rem 0", color: "#FF69B4" }}>
      <p>Say <b>"HELP"</b> or <b>"DANGER"</b> to trigger SOS.</p>
      <button
        onClick={startListening}
        style={{
          margin: "0.5rem",
          padding: "0.6rem 1rem",
          borderRadius: "8px",
          border: "none",
          background: "#ff4081",
          color: "white",
          cursor: "pointer",
        }}
      >
        🎤 Start Voice SOS
      </button>
      <button
        onClick={stopListening}
        style={{
          margin: "0.5rem",
          padding: "0.6rem 1rem",
          borderRadius: "8px",
          border: "none",
          background: "#555",
          color: "white",
          cursor: "pointer",
        }}
      >
        ⏹ Stop
      </button>
    </div>
  );
};

export default VoiceSOS;
