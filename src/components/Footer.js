import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer
      style={{
        background: "#f8fafc",
        color: "#6b7280",
        padding: "1rem 1rem",
        fontFamily: "'Inter', sans-serif",
        borderTop: "1px solid #e2e8f0",
        marginTop: "1rem",
        fontSize: "0.875rem", // A slightly smaller base font size
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem",
          textAlign: "center",
        }}
      >
        {/* Main Content Row */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
          {/* Brand */}
          <h3
            style={{
              fontSize: "1.25rem",
              fontWeight: "bold",
              color: "#4b5563",
              marginBottom: "0.5rem",
            }}
          >
            SHE-SECURE
          </h3>

          {/* Quick Links */}
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" }}>
            <Link to="/about" style={linkStyle}>
              About
            </Link>
            <Link to="/helplines" style={linkStyle}>
              Helplines
            </Link>
            <Link to="/safety-tips" style={linkStyle}>
              Safety Tips
            </Link>
            <Link to="/womens-law" style={linkStyle}>
              Women's Law
            </Link>
          </div>

          {/* Social Icons */}
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" style={socialIconStyle}>
              <i className="fab fa-twitter"></i>
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={socialIconStyle}>
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={socialIconStyle}>
              <i className="fab fa-instagram"></i>
            </a>
          </div>
        </div>

        {/* Copyright */}
        <p style={{ fontSize: "0.75rem", color: "#9ca3af", margin: 0 }}>
          © {new Date().getFullYear()} SHE-SECURE. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

const linkStyle = {
  color: "#6b7280",
  textDecoration: "none",
  fontWeight: "500",
  transition: "color 0.3s ease",
};

const socialIconStyle = {
  color: "#6b7280",
  fontSize: "1rem",
  transition: "color 0.3s ease",
};
