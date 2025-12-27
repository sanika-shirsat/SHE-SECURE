// src/components/Signup.js
import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase"; // ✅ directly import

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      navigate("/profile"); // ✅ redirect to profile after signup
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={formContainerStyle}>
        <h2 style={titleStyle}>Create an Account</h2>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            style={inputStyle}
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            style={inputStyle}
            required
          />
          <button type="submit" style={buttonStyle}>
            Sign Up
          </button>
        </form>

        {error && <p style={{ color: "#B91C1C", marginTop: "1rem" }}>{error}</p>}

        <p style={{ marginTop: "1.5rem", color: "#6B7280" }}>
          Already have an account?{" "}
          <Link to="/login" style={switchLinkStyle}>
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}

// ✅ Styles
const containerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  background: "linear-gradient(135deg, #fce7f3, #ede9fe, #e0f2fe)", // same gradient as Login
  fontFamily: "Poppins, sans-serif",
};

const formContainerStyle = {
  width: "100%",
  maxWidth: "400px",
  padding: "2rem",
  backgroundColor: "white",
  borderRadius: "20px",
  boxShadow: "0 8px 30px rgba(0, 0, 0, 0.08)",
  textAlign: "center",
};

const titleStyle = {
  color: "#5b2a86",
  fontSize: "1.8rem",
  fontWeight: "600",
  marginBottom: "1.5rem",
};

const inputStyle = {
  width: "100%",
  padding: "1rem",
  borderRadius: "10px",
  border: "1px solid #D1D5DB",
  fontSize: "1rem",
  outline: "none",
};

const buttonStyle = {
  background: "linear-gradient(90deg, #c084fc, #8b5cf6)",
  color: "white",
  padding: "1rem",
  border: "none",
  borderRadius: "10px",
  cursor: "pointer",
  fontSize: "1rem",
  fontWeight: "bold",
  transition: "all 0.3s ease",
  boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
};

const switchLinkStyle = {
  color: "#7e57c2",
  textDecoration: "none",
  fontWeight: "600",
  cursor: "pointer",
};
