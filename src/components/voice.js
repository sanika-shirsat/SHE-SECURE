// src/pages/voice.js
import React, { useState, useRef } from "react";
import axios from "axios";
import { db, auth } from "../firebase";
import { ref, push } from "firebase/database";

const getLocation = async () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err.message)
    );
  });
};

export default function Voice() {
  const [status, setStatus] = useState("Set your code word & start listening");
  const [isListening, setIsListening] = useState(false);
  const [keyword, setKeyword] = useState("help"); // default
  const [locked, setLocked] = useState(false); // ✅ lock code word after starting
  const recognitionRef = useRef(null);

  const initRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatus("❌ Speech Recognition not supported in this browser");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    return recognition;
  };

  const startListening = () => {
    const recognition = initRecognition();
    if (!recognition) return;

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    setLocked(true); // ✅ code word is now fixed
    setStatus(`🎤 Listening for "${keyword}"...`);

    recognition.onresult = async (event) => {
      const transcript =
        event.results[event.results.length - 1][0].transcript.toLowerCase();
      console.log("Transcript heard:", transcript);
      setStatus(`Heard: "${transcript}"`);

      if (transcript.includes(keyword.toLowerCase())) {
        setStatus("🚨 SOS Triggered! Sending alert...");
        try {
          const location = await getLocation();
          await push(ref(db, `alerts/${auth.currentUser.uid}`), {
            message: "🚨 Emergency! Please help!",
            location,
            timestamp: Date.now(),
          });
          await axios.post("http://localhost:5000/send-sms", {
            userId: auth.currentUser.uid,
            location,
          });
          setStatus("✅ SOS sent successfully");
        } catch (error) {
          setStatus("Error: " + error.message);
        }
      }
    };

    recognition.onerror = (err) => {
      console.error("Recognition error:", err);
      setStatus("Error: " + err.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      if (isListening) {
        recognition.start(); // auto-restart
      } else {
        setStatus("Stopped. Tap Start to listen again.");
      }
    };
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      setStatus("Stopped");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-2xl font-bold mb-4">🎤 Voice SOS</h1>

      {/* Code word input */}
      <div className="mb-4">
        <label className="block text-sm mb-1">Set your secret code word:</label>
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          disabled={locked} // ✅ disable once locked
          className="border px-2 py-1 rounded text-black disabled:opacity-50"
          placeholder="e.g., lotus"
        />
        {locked && (
          <p className="text-xs text-green-400 mt-1">
            ✅ Code word locked: "{keyword}"
          </p>
        )}
      </div>

      {/* Buttons */}
      <div className="flex gap-4">
        <button
          onClick={startListening}
          disabled={isListening}
          className={`px-4 py-2 rounded-lg ${
            isListening ? "bg-gray-500" : "bg-green-600"
          }`}
        >
          ▶️ Start Listening
        </button>
        <button
          onClick={stopListening}
          disabled={!isListening}
          className={`px-4 py-2 rounded-lg ${
            !isListening ? "bg-gray-500" : "bg-red-600"
          }`}
        >
          ⏹️ Stop Listening
        </button>
      </div>

      <p className="mt-6 text-sm">{status}</p>
    </div>
  );
}
