// src/components/Login.js
import React, { useState } from "react";
import { auth } from "../firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); 
    try {
      let userCredential;
      if (isRegister) {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      }

      onLogin(userCredential.user); // update user in parent
      navigate("/dashboard"); // redirect to dashboard
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={formContainerStyle}>
        <p style={taglineStyle}>Empowering women with safety, everywhere ✨</p>
        <h2 style={titleStyle}>{isRegister ? "Create Account" : "Welcome Back"}</h2>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />
          <button type="submit" style={buttonStyle}>
            {isRegister ? "Register" : "Login"}
          </button>
        </form>

        {error && <p style={{ color: "#f87171", marginTop: "10px", fontSize: "14px" }}>{error}</p>}

        <p style={switchStyle}>
          {isRegister ? "Already have an account?" : "Don’t have an account?"}{" "}
          <span style={switchLinkStyle} onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? "Login" : "Register"}
          </span>
        </p>
      </div>
    </div>
  );
}

// Styles
const containerStyle = {
  height: "100vh",
  backgroundColor: "#000000",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: "Poppins, sans-serif",
};

const formContainerStyle = {
  backgroundColor: "#1a1a1a",
  padding: "40px",
  borderRadius: "20px",
  width: "380px",
  textAlign: "center",
  boxShadow: "0 8px 30px rgba(255,255,255,0.05)",
};

const taglineStyle = {
  fontSize: "15px",
  color: "#FF69B4",
  marginBottom: "18px",
  fontWeight: "500",
};

const titleStyle = {
  marginBottom: "25px",
  color: "#FF69B4",
  fontWeight: "600",
  fontSize: "22px",
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  margin: "10px 0",
  borderRadius: "10px",
  border: "1px solid #444444",
  fontSize: "14px",
  backgroundColor: "#222222",
  color: "#ffffff",
  outline: "none",
};

const buttonStyle = {
  background: "linear-gradient(90deg, #FF69B4, #9370DB)",
  color: "white",
  padding: "12px",
  border: "none",
  borderRadius: "10px",
  cursor: "pointer",
  width: "100%",
  fontSize: "16px",
  marginTop: "12px",
  fontWeight: "600",
  transition: "all 0.3s ease",
};

const switchStyle = {
  marginTop: "20px",
  fontSize: "14px",
  color: "#CCCCCC",
};

const switchLinkStyle = {
  color: "#FF69B4",
  cursor: "pointer",
  fontWeight: "600",
};
