// src/components/SelfDefenseVideos.js
import React from "react";

export default function SelfDefenseVideos() {
  // Example video list
  const videos = [
    {
      title: "Basic Self-Defense Moves",
      url: "https://www.youtube.com/embed/1APzXW3M5DQ"
    },
    {
      title: "Street Safety Techniques",
      url: "https://www.youtube.com/embed/JYq7qGkI6ko"
    },
    {
      title: "Using Everyday Objects for Defense",
      url: "https://www.youtube.com/embed/L4Xy1pPjblM"
    },
    {
      title: "Self-Defense for Women",
      url: "https://www.youtube.com/embed/3t2J3hS9YtQ"
    }
  ];

  return (
    <div style={{ fontFamily: "Poppins, sans-serif", padding: "20px", maxWidth: "900px", margin: "auto" }}>
      <div style={{ marginBottom: "20px", textAlign: "left" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#4c1d95" }}>
          Self-Defense Videos
        </h1>
        <p style={{ fontSize: "16px", color: "#374151" }}>
          Learn essential self-defense techniques through curated videos.
        </p>
      </div>

      {/* Videos Grid */}
      <div style={{ display: "grid", gap: "20px" }}>
        {videos.map((video, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: "#fce7f3",
              padding: "15px",
              borderRadius: "12px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
            }}
          >
            <div style={{ fontWeight: "600", fontSize: "16px", color: "#6b21a8", marginBottom: "10px" }}>
              {video.title}
            </div>
            <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, overflow: "hidden", borderRadius: "10px" }}>
              <iframe
                src={video.url}
                title={video.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", borderRadius: "10px" }}
              ></iframe>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

