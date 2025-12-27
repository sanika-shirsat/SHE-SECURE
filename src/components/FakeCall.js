// src/components/FakeCall.js
import React, { useState, useRef, useEffect } from "react";

const FakeCall = () => {
  const [incoming, setIncoming] = useState(false);
  const [inCall, setInCall] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(false);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const bufferRef = useRef(null);
  const sourceRef = useRef(null);

  const ringtone = "/ringtone.mp3"; // file inside public folder

  // -------------------- Timer --------------------
  useEffect(() => {
    let interval = null;
    if (inCall) {
      interval = setInterval(() => setCallSeconds(prev => prev + 1), 1000);
    } else {
      setCallSeconds(0);
    }
    return () => clearInterval(interval);
  }, [inCall]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // -------------------- Load Ringtone --------------------
  useEffect(() => {
    // Initialize AudioContext and load buffer
    audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    fetch(ringtone)
      .then(res => res.arrayBuffer())
      .then(arrayBuffer => audioCtxRef.current.decodeAudioData(arrayBuffer))
      .then(audioBuffer => {
        bufferRef.current = audioBuffer;
      })
      .catch(err => console.error("Error loading ringtone:", err));
  }, []);

  // -------------------- Play/Stop Ringtone --------------------
  const playRingtone = () => {
    if (!bufferRef.current) return;

    const ctx = audioCtxRef.current;
    const source = ctx.createBufferSource();
    source.buffer = bufferRef.current;
    source.loop = true;
    source.connect(ctx.destination);
    source.start(0);
    sourceRef.current = source;
  };

  const stopRingtone = () => {
    if (sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
  };

  // -------------------- Call Handlers --------------------
  const triggerFakeCall = () => {
    setIncoming(true);

    // Resume AudioContext (required by some browsers)
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().then(() => playRingtone());
    } else {
      playRingtone();
    }
  };

  const acceptCall = () => {
    setInCall(true);
    setIncoming(false);
    stopRingtone();
  };

  const endCall = () => {
    setIncoming(false);
    setInCall(false);
    setCallSeconds(0);
    setIsMuted(false);
    setSpeakerOn(false);
    stopRingtone();
  };

  // -------------------- Styles --------------------
  const overlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "#111",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 9999,
    fontFamily: "sans-serif",
  };

  const controlBtnStyle = {
    background: "#333",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    padding: "1rem",
    fontSize: "1.5rem",
    cursor: "pointer",
    margin: "0 1rem",
    minWidth: "50px",
  };

  // -------------------- Render --------------------
  return (
    <div style={{ textAlign: "center" }}>
      <button
        onClick={triggerFakeCall}
        style={{
          background: "#FF69B4",
          color: "#fff",
          padding: "0.8rem 1.5rem",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "600",
        }}
      >
        📞 Fake Call
      </button>

      {/* Incoming Call */}
      {incoming && (
        <div
          style={{
            ...overlayStyle,
            padding: "2rem 1rem",
            height: "100vh",
            boxSizing: "border-box",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <h2 style={{ marginBottom: "0.5rem" }}>📱 Incoming Call</h2>
            <h3 style={{ marginBottom: "1rem" }}>Unknown Number</h3>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "1rem",
            }}
          >
            <button
              onClick={acceptCall}
              style={{ ...controlBtnStyle, background: "green" }}
            >
              ✅
            </button>
            <button
              onClick={endCall}
              style={{ ...controlBtnStyle, background: "red" }}
            >
              ❌
            </button>
          </div>
        </div>
      )}

      {/* In-Call Screen */}
      {inCall && (
        <div
          style={{
            ...overlayStyle,
            padding: "2rem 1rem",
            height: "100vh",
            boxSizing: "border-box",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <h2 style={{ marginBottom: "0.5rem" }}>📞 In Call</h2>
            <h3 style={{ marginBottom: "1rem" }}>+91 98765 43210</h3>
            <p>{formatTime(callSeconds)}</p>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "1rem",
            }}
          >
            <button
              style={controlBtnStyle}
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? "🔇" : "🎤"}
            </button>
            <button style={controlBtnStyle} onClick={endCall}>
              ❌
            </button>
            <button
              style={controlBtnStyle}
              onClick={() => setSpeakerOn(!speakerOn)}
            >
              {speakerOn ? "🔊" : "🔈"}
            </button>
            <button style={controlBtnStyle}>⌨️</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FakeCall;
