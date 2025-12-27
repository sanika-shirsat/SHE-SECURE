// src/components/AboutUs.js
import React from "react";

export default function AboutUs() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "black", // page background
        padding: "50px 20px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Poppins, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          padding: "40px",
          background: "#1a1a1a", // card color
          borderRadius: "20px",
          boxShadow: "0 6px 18px rgba(0,0,0,0.3)",
        }}
      >
        <h1
          style={{
            color: "#5b21b6",
            fontSize: "32px",
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "20px",
          }}
        >
          About <span style={{ color: "#d946ef" }}>SHE-SECURE</span>
        </h1>

        <p
          style={{
            color: "#ddd",
            lineHeight: "1.8",
            fontSize: "17px",
            textAlign: "center",
            marginBottom: "20px",
          }}
        >
          <strong>SHE-SECURE</strong> is a dedicated women’s safety platform built
          to provide <b>immediate assistance</b> during emergencies.  
          With just a tap on the <b style={{ color: "#dc2626" }}>SOS button</b>, your
          trusted guardians receive your <b>live location instantly</b>.
        </p>

        <p
          style={{
            color: "#ddd",
            lineHeight: "1.8",
            fontSize: "17px",
            textAlign: "center",
            marginBottom: "30px",
          }}
        >
          Whether it’s an emergency or a simple check-in, you can easily{" "}
          <b>share your location</b>, manage your guardians, and access
          essential safety resources — all in one place.  
          Our mission is to make safety <b>accessible, reliable, and always within reach</b>.
        </p>

        <div style={{ marginTop: "30px" }}>
          <h3
            style={{
              color: "#5b21b6",
              fontSize: "22px",
              textAlign: "center",
              marginBottom: "15px",
            }}
          >
            ✨ Key Highlights
          </h3>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              textAlign: "left",
              maxWidth: "600px",
              margin: "0 auto",
              fontSize: "16px",
              lineHeight: "1.8",
              color: "#ccc",
            }}
          >
            <li style={{ marginBottom: "10px" }}>🚨 One-tap SOS with real-time location</li>
            <li style={{ marginBottom: "10px" }}>📍 Easy location sharing for daily safety</li>
            <li style={{ marginBottom: "10px" }}>👨‍👩‍👧 Manage multiple guardians effortlessly</li>
            <li style={{ marginBottom: "10px" }}>🔐 Secure, reliable, and instant alerts</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
