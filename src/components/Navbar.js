// src/components/Navbar.js
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaBars, FaUserCircle, FaTimes } from "react-icons/fa";
import logo from "../assets/logo.png";

export default function Navbar({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfile = () => setProfileOpen(!profileOpen);

  return (
    <>
      {/* Navbar */}
      <nav
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 20px",
          background: "#1a1a1a",
          color: "white",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          position: "sticky",
          top: 0,
          zIndex: 1000,
        }}
      >
        {/* Left: Sidebar toggle + Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <FaBars onClick={toggleSidebar} style={{ fontSize: "28px", cursor: "pointer" }} />
          <img src={logo} alt="SHE-SECURE" style={{ height: "60px" }} />
        </div>

        {/* Right: Profile icon */}
        <div style={{ position: "relative" }}>
          <FaUserCircle
            onClick={toggleProfile}
            style={{ fontSize: "36px", cursor: "pointer" }}
          />

          {profileOpen && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: "45px",
                background: "white",
                boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
                borderRadius: "10px",
                width: "200px",
                zIndex: 1200,
                padding: "12px",
                fontFamily: "Poppins, sans-serif",
              }}
            >
              {user && (
                <div style={{ marginBottom: "10px", fontWeight: "600", color: "#4c1d95" }}>
                  {user.email || "User"}
                </div>
              )}
              <Link to="/dashboard" style={profileLinkStyle} onClick={() => setProfileOpen(false)}>Dashboard</Link>
              <Link to="/manage-safezones" style={profileLinkStyle} onClick={() => setProfileOpen(false)}>Safe Zones</Link>
              <Link to="/manage-guardian" style={profileLinkStyle} onClick={() => setProfileOpen(false)}>Contacts</Link>
              <button
                onClick={onLogout}
                style={{
                  marginTop: "10px",
                  width: "100%",
                  background: "linear-gradient(90deg, #d16ba5, #c777b9, #ba83ca)",
                  color: "white",
                  padding: "8px",
                  borderRadius: "6px",
                  border: "none",
                  fontWeight: "500",
                  cursor: "pointer",
                  transition: "0.3s ease",
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Sidebar */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: sidebarOpen ? "0px" : "-260px",
          width: "260px",
          height: "100%",
          background: "#fff",
          boxShadow: "2px 0 12px rgba(0,0,0,0.2)",
          transition: "left 0.3s ease",
          zIndex: 1100,
          paddingTop: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        <FaTimes
          onClick={toggleSidebar}
          style={{ fontSize: "24px", cursor: "pointer", alignSelf: "flex-end", marginRight: "12px" }}
        />
        <Link to="/" style={sidebarLinkStyle} onClick={toggleSidebar}>Home</Link>
        <Link to="/manage-guardian" style={sidebarLinkStyle} onClick={toggleSidebar}>Contacts</Link>
        <Link to="/dashboard" style={sidebarLinkStyle} onClick={toggleSidebar}>Dashboard</Link>
        <Link to="/manage-safezones" style={sidebarLinkStyle} onClick={toggleSidebar}>Manage Safe Zone</Link>
        <Link to="/womens-law" style={sidebarLinkStyle} onClick={toggleSidebar}>Women's Law</Link>
        <Link to="/safety-tips" style={sidebarLinkStyle} onClick={toggleSidebar}>Safety Tips</Link>
        <Link to="/about" style={sidebarLinkStyle} onClick={toggleSidebar}>About Us</Link>
        <Link to="/settings" style={sidebarLinkStyle} onClick={toggleSidebar}>Settings</Link>
      </div>

      {/* Overlay when sidebar open */}
      {sidebarOpen && (
        <div
          onClick={toggleSidebar}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.3)",
            zIndex: 1050,
          }}
        />
      )}
    </>
  );
}

// Sidebar link styles
const sidebarLinkStyle = {
  color: "#5b0e2d",
  textDecoration: "none",
  fontSize: "16px",
  fontWeight: "500",
  padding: "10px 20px",
  borderRadius: "6px",
  transition: "0.2s ease",
  cursor: "pointer",
  fontFamily: "Poppins, sans-serif",
  display: "block",
};

// Profile dropdown links
const profileLinkStyle = {
  display: "block",
  padding: "8px 0",
  color: "#5b0e2d",
  textDecoration: "none",
  fontWeight: "500",
  transition: "0.2s ease",
  cursor: "pointer",
};
