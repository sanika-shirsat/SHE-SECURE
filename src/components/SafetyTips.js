// src/components/SafetyTips.js
import React from "react";
import { FaWalking, FaPhoneAlt, FaLock, FaMapMarkerAlt, FaEye, FaShieldAlt } from "react-icons/fa";

export default function SafetyTips() {
  const tips = [
    {
      icon: <FaWalking />,
      title: "Be Aware of Surroundings",
      desc: "Always stay alert in public places. Avoid using headphones at high volume."
    },
    {
      icon: <FaMapMarkerAlt />,
      title: "Share Your Location",
      desc: "Keep trusted guardians informed of your real-time location when traveling."
    },
    {
      icon: <FaPhoneAlt />,
      title: "Keep Emergency Numbers Handy",
      desc: "Save police, ambulance, and women's helpline numbers on speed dial."
    },
    {
      icon: <FaLock />,
      title: "Secure Your Devices",
      desc: "Use passcodes or biometric locks on your phone. Avoid sharing personal info online."
    },
    {
      icon: <FaWalking />,
      title: "Use Safe Routes",
      desc: "Prefer well-lit streets, public transport, and populated areas."
    },
    {
      icon: <FaPhoneAlt />,
      title: "Trust Your Instincts",
      desc: "If something feels unsafe, leave immediately and seek help."
    },
    {
      icon: <FaEye />,
      title: "Stay Visible",
      desc: "Wear bright clothes at night and stay in areas where you can be seen."
    },
    {
      icon: <FaShieldAlt />,
      title: "Learn Self-Defense",
      desc: "Basic self-defense techniques can help you stay safe in emergencies."
    }
  ];

  const videos = [
    { title: "Self Defense Techniques 1", url: "https://www.youtube.com/embed/jAh0cU1J5zk" },
    { title: "Self Defense Techniques 2", url: "https://www.youtube.com/embed/KVpxP3ZZtAc" },
    { title: "Self Defense Techniques 3", url: "https://www.youtube.com/embed/B725c7vi1xk" },
    { title: "Simple Self Defense Moves You Should Know", url: "https://www.youtube.com/embed/jq7yqox1D5w" },
    { title: "Self Defense Tip: Using Everyday Items", url: "https://www.youtube.com/embed/Hq6pDOzvjmI" },
    { title: "Self Defense Techniques Explained", url: "https://www.youtube.com/embed/M4_8PoRQP8w" }
  ];

  return (
    <div style={{ fontFamily: "Poppins, sans-serif", padding: "20px", maxWidth: "800px", margin: "auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "20px", textAlign: "left" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#4c1d95" }}>Safety Tips</h1>
        <p style={{ fontSize: "16px", color: "#374151" }}>Simple precautions to stay safe wherever you are.</p>
      </div>

      {/* Tips Grid */}
      <div style={{ display: "grid", gap: "15px", marginBottom: "30px" }}>
        {tips.map((tip, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "12px",
              backgroundColor: "#f3e8ff",
              padding: "15px",
              borderRadius: "12px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
            }}
          >
            <div style={{ fontSize: "24px", color: "#6b21a8", marginTop: "4px" }}>{tip.icon}</div>
            <div>
              <div style={{ fontWeight: "600", fontSize: "16px", color: "#4c1d95" }}>{tip.title}</div>
              <p style={{ fontSize: "14px", color: "#4b5563", marginTop: "4px" }}>{tip.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Self Defense Videos */}
      <div style={{ marginTop: "20px" }}>
        <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#4c1d95", marginBottom: "15px" }}>Self Defense Videos</h2>
        <div style={{ display: "grid", gap: "20px" }}>
          {videos.map((video, idx) => (
            <div key={idx} style={{ borderRadius: "12px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.12)" }}>
              <iframe
                width="100%"
                height="315"
                src={video.url}
                title={video.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
              <p style={{ padding: "8px 12px", fontWeight: "600", color: "#4c1d95" }}>{video.title}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
