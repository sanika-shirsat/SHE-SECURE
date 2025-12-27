import React, { useState, useEffect } from "react";
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./components/Home";
import AboutUs from "./components/AboutUs";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Profile from "./components/Profile";
import ManageGuardian from "./components/users/ManageGuardian";
import WomensLaw from "./components/WomensLaw";
import SafetyTips from "./components/SafetyTips";
import Settings from "./components/Settings";
import Dashboard from "./components/Dashboard";
import Helplines from "./components/Helplines";
import ManageSafeZones from "./components/ManageSafeZones";
import RouteMap from "./components/RouteMap";


import { auth } from "./firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";

// -------------------- Route Guards --------------------
const ProtectedRoute = ({ user, children }) => (!user ? <Navigate to="/login" replace /> : children);
const PublicRoute = ({ user, children }) => (user ? <Navigate to="/" replace /> : children);

// -------------------- Layout --------------------
const Layout = ({ user, onLogout }) => (
  // We're replacing the fragment with a div to apply the background style
  <div style={{ backgroundColor: "#000000", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
    <Navbar user={user} onLogout={onLogout} />
    <div style={{ flex: 1 }}>
      <Outlet /> {/* Renders the child routes */}
    </div>
    <Footer />
  </div>
);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      console.error("Logout Error:", err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", color: "#fff", backgroundColor: "#000" }}>
        <h2>Loading...</h2>
      </div>
    );
  }

  // -------------------- Routes --------------------
  const router = createBrowserRouter(
    [
      {
        element: <Layout user={user} onLogout={handleLogout} />,
        children: [
          // Public Routes (accessible to all)
          { path: "/about", element: <AboutUs /> },
          { path: "/womens-law", element: <WomensLaw /> },
          { path: "/safety-tips", element: <SafetyTips /> },
          { path: "/settings", element: <Settings /> },
          { path: "/helplines", element: <Helplines /> },
          { path: "/login", element: <PublicRoute user={user}><Login onLogin={setUser} /></PublicRoute> },
          { path: "/signup", element: <PublicRoute user={user}><Signup onLogin={setUser} /></PublicRoute> },

          // Protected Routes (only for logged-in users)
          { path: "/", element: <ProtectedRoute user={user}><Home user={user} /></ProtectedRoute> },
          { path: "/profile", element: <ProtectedRoute user={user}><Profile user={user} /></ProtectedRoute> },
          { path: "/manage-guardian", element: <ProtectedRoute user={user}><ManageGuardian user={user} /></ProtectedRoute> },
          { path: "/manage-safezones", element: <ProtectedRoute user={user}><ManageSafeZones user={user} /></ProtectedRoute> },
          { path: "/dashboard", element: <ProtectedRoute user={user}><Dashboard /></ProtectedRoute> },
          { path: "/route", element: <ProtectedRoute user={user}><RouteMap /></ProtectedRoute> },


          // Fallback for unmatched routes
          { path: "*", element: <Navigate to="/" replace /> },
        ],
      },
    ],
    {
      future: {
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      },
    }
  );

  return <RouterProvider router={router} />;
}

export default App;
