// src/components/SmartSOS.js
import React, { useEffect, useState } from "react";

export default function SmartSOS({ triggerSOS }) {
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [shakeEnabled, setShakeEnabled] = useState(false);

  useEffect(() => {
    // --- Voice Command SOS ---
    let recognition;
    if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.lang = "en-US";
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript
          .trim()
          .toLowerCase();
        console.log("Heard:", transcript);

        if (transcript.includes("help me") || transcript.includes("sos")) {
          triggerSOS(); // call your existing SOS function
          alert("SOS triggered via voice!");
        }
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
      };

      if (voiceEnabled) recognition.start();
      else if (recognition) recognition.stop();
    } else {
      console.warn("Browser does not support Speech Recognition");
    }

    // --- Shake Detection SOS ---
    let lastX, lastY, lastZ;
    const shakeThreshold = 15;

    const handleMotion = (event) => {
      const { x, y, z } = event.accelerationIncludingGravity;
      if (lastX !== undefined) {
        const deltaX = Math.abs(x - lastX);
        const deltaY = Math.abs(y - lastY);
        const deltaZ = Math.abs(z - lastZ);

        if (deltaX + deltaY + deltaZ > shakeThreshold) {
          triggerSOS(); // call your existing SOS function
          alert("SOS triggered via shake!");
        }
      }
      lastX = x;
      lastY = y;
      lastZ = z;
    };

    if (shakeEnabled) window.addEventListener("devicemotion", handleMotion);
    else window.removeEventListener("devicemotion", handleMotion);

    // Cleanup
    return () => {
      if (recognition) recognition.stop();
      window.removeEventListener("devicemotion", handleMotion);
    };
  }, [voiceEnabled, shakeEnabled, triggerSOS]);

  return (
    <div style={{ marginTop: "20px" }}>
      <h3>Smart Emergency Detection</h3>
      <div style={{ display: "flex", gap: "15px", marginTop: "10px" }}>
        <button onClick={() => setVoiceEnabled(!voiceEnabled)}>
          {voiceEnabled ? "Disable Voice SOS" : "Enable Voice SOS"}
        </button>
        <button onClick={() => setShakeEnabled(!shakeEnabled)}>
          {shakeEnabled ? "Disable Shake SOS" : "Enable Shake SOS"}
        </button>
      </div>
      <p style={{ marginTop: "10px", fontStyle: "italic" }}>
        ⚠ Make sure microphone & motion access are allowed in your browser.
      </p>
    </div>
  );
}
