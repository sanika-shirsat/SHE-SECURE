// src/components/Profile.js
import React, { useState, useEffect } from "react";
import { getFirestore, doc, getDoc, updateDoc } from "firebase/firestore";

export default function Profile({ user }) {
  const [profileData, setProfileData] = useState({ name: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [editingPhone, setEditingPhone] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");

  const db = getFirestore();

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      try {
        const userDocRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(userDocRef);

        if (docSnap.exists()) {
          setProfileData(docSnap.data());
          setNewName(docSnap.data().name || "");
          setNewPhone(docSnap.data().phone || "");
        }
        setLoading(false);
      } catch (err) {
        console.error("Error fetching profile:", err);
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user, db]);

  const handleUpdate = async (field, value, setEditing) => {
    if (!user) return;
    try {
      const userDocRef = doc(db, "users", user.uid);
      await updateDoc(userDocRef, { [field]: value });
      setProfileData((prev) => ({ ...prev, [field]: value }));
      setEditing(false);
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  if (!user || loading) {
    return (
      <div
        style={{
          backgroundColor: "#000",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
        }}
      >
        <p>Loading user...</p>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#000",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "2rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "500px",
          padding: "2rem",
          background: "#1a1a1a",
          borderRadius: "16px",
          boxShadow: "0 6px 18px rgba(0,0,0,0.5)",
          color: "#fff",
        }}
      >
        <h2
          style={{
            marginBottom: "1.5rem",
            textAlign: "center",
            color: "#e6399b",
          }}
        >
          My Profile
        </h2>

        <div style={{ marginBottom: "1rem" }}>
          <strong>User ID:</strong>
          <p style={{ margin: "4px 0", color: "#bbb" }}>{user.uid}</p>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <strong>Email:</strong>
          <p style={{ margin: "4px 0", color: "#bbb" }}>{user.email}</p>
        </div>

        {/* Editable Name */}
        <div style={{ marginBottom: "1rem" }}>
          <strong>Name:</strong>
          <div style={{ marginTop: "4px" }}>
            {editingName ? (
              <>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  style={{
                    padding: "6px",
                    marginRight: "8px",
                    borderRadius: "6px",
                    border: "1px solid #444",
                    background: "#000",
                    color: "#fff",
                  }}
                />
                <button
                  onClick={() => handleUpdate("name", newName, setEditingName)}
                  style={{
                    marginRight: "6px",
                    background: "#e6399b",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Save
                </button>
                <button
                  onClick={() => setEditingName(false)}
                  style={{
                    background: "#444",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <span style={{ color: "#bbb" }}>{profileData.name || "N/A"}</span>{" "}
                <button
                  onClick={() => setEditingName(true)}
                  style={{
                    marginLeft: "8px",
                    background: "#e6399b",
                    color: "#fff",
                    border: "none",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Edit
                </button>
              </>
            )}
          </div>
        </div>

        {/* Editable Phone */}
        <div style={{ marginBottom: "1rem" }}>
          <strong>Phone:</strong>
          <div style={{ marginTop: "4px" }}>
            {editingPhone ? (
              <>
                <input
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  style={{
                    padding: "6px",
                    marginRight: "8px",
                    borderRadius: "6px",
                    border: "1px solid #444",
                    background: "#000",
                    color: "#fff",
                  }}
                />
                <button
                  onClick={() => handleUpdate("phone", newPhone, setEditingPhone)}
                  style={{
                    marginRight: "6px",
                    background: "#e6399b",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Save
                </button>
                <button
                  onClick={() => setEditingPhone(false)}
                  style={{
                    background: "#444",
                    color: "#fff",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <span style={{ color: "#bbb" }}>{profileData.phone || "N/A"}</span>{" "}
                <button
                  onClick={() => setEditingPhone(true)}
                  style={{
                    marginLeft: "8px",
                    background: "#e6399b",
                    color: "#fff",
                    border: "none",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Edit
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
