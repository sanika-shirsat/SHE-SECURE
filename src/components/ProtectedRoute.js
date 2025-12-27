// src/components/ProtectedRoute.js
import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ user, children }) {
  if (!user) {
    // Not logged in, redirect to login
    return <Navigate to="/login" replace />;
  }
  return children; // Logged in, render children
}
