// src/components/ManageGuardian.js
import React, { useState, useEffect } from "react";
import { db, auth } from "../../firebase";
import { ref, onValue, push, remove, update } from "firebase/database";

export default function ManageGuardian({ onSelectGuardian }) {
  const [user, setUser] = useState(null);
  const [guardians, setGuardians] = useState([]);
  const [newGuardianName, setNewGuardianName] = useState("");
  const [newGuardianNumber, setNewGuardianNumber] = useState("");
  const [inputError, setInputError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingNumber, setEditingNumber] = useState("");

  // ✅ Get current logged-in user
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // ✅ Fetch guardians for this user
  useEffect(() => {
    if (!user) return;

    const guardiansRef = ref(db, `guardians/${user.uid}`);
    const unsubscribe = onValue(guardiansRef, (snapshot) => {
      const data = snapshot.val();
      const guardianList = data
        ? Object.entries(data).map(([id, g]) => ({ id, ...g }))
        : [];
      setGuardians(guardianList);
    });

    return () => unsubscribe();
  }, [user]);

  // ✅ Add new guardian
  const addGuardian = async () => {
    if (!newGuardianName.trim() || !newGuardianNumber.trim()) {
      setInputError("Both name and number/email are required.");
      return;
    }
    if (!user) return alert("You must be logged in to add a guardian.");

    try {
      const guardiansRef = ref(db, `guardians/${user.uid}`);
      await push(guardiansRef, {
        name: newGuardianName.trim(),
        number: newGuardianNumber.trim(),
      });
      console.log("Guardian added:", newGuardianName, newGuardianNumber);
      setNewGuardianName("");
      setNewGuardianNumber("");
      setInputError("");
    } catch (err) {
      console.error("Error adding guardian:", err);
      alert("Failed to add guardian. Check Firebase rules.");
    }
  };

  // ✅ Delete guardian
  const deleteGuardian = async (id) => {
    if (!user) return;
    if (!window.confirm("Are you sure you want to remove this guardian?")) return;
    await remove(ref(db, `guardians/${user.uid}/${id}`));
  };

  // ✅ Edit guardian
  const startEditing = (g) => {
    setEditingId(g.id);
    setEditingName(g.name);
    setEditingNumber(g.number);
  };

  const saveEdit = async () => {
    if (!editingName.trim() || !editingNumber.trim())
      return alert("Both name and number/email are required.");
    await update(ref(db, `guardians/${user.uid}/${editingId}`), {
      name: editingName.trim(),
      number: editingNumber.trim(),
    });
    setEditingId(null);
    setEditingName("");
    setEditingNumber("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName("");
    setEditingNumber("");
  };

  // ✅ Styles
  const styles = {
    pageContainer: {
      padding: "2rem",
      fontFamily: "Poppins, sans-serif",
      backgroundColor: "#000000",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      color: "#ffffff",
    },
    card: {
      backgroundColor: "#1a1a1a",
      padding: "2.5rem",
      borderRadius: "20px",
      boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
      maxWidth: "600px",
      width: "100%",
      marginBottom: "2rem",
    },
    input: {
      flex: 1,
      padding: "1rem",
      borderRadius: "12px",
      border: "1px solid #374151",
      backgroundColor: "#111111",
      color: "#ffffff",
      outline: "none",
    },
    addButton: {
      padding: "1rem 1.5rem",
      borderRadius: "12px",
      border: "none",
      background: "linear-gradient(90deg, #9370DB 0%, #FF69B4 100%)",
      color: "white",
      fontWeight: "600",
      cursor: "pointer",
    },
    guardianItem: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "1rem 0",
      borderBottom: "1px solid #374151",
    },
    guardianInfo: { display: "flex", flexDirection: "column", flexGrow: 1 },
    nameText: { fontWeight: "600", color: "#F3F4F6" },
    numberText: { fontSize: "0.9rem", color: "#9CA3AF" },
    actions: { display: "flex", gap: "0.5rem" },
    selectButton: {
      background: "#10B981",
      color: "white",
      border: "none",
      padding: "0.5rem 1rem",
      borderRadius: "8px",
      cursor: "pointer",
    },
    editButton: {
      background: "#3B82F6",
      color: "white",
      border: "none",
      padding: "0.5rem 1rem",
      borderRadius: "8px",
      cursor: "pointer",
    },
    deleteButton: {
      background: "#EF4444",
      color: "white",
      border: "none",
      padding: "0.5rem 1rem",
      borderRadius: "8px",
      cursor: "pointer",
    },
    cancelButton: {
      background: "#9CA3AF",
      color: "white",
      border: "none",
      padding: "0.5rem 1rem",
      borderRadius: "8px",
      cursor: "pointer",
    },
  };

  return (
    <div style={styles.pageContainer}>
      <div style={styles.card}>
        <h2
          style={{
            fontSize: "2rem",
            fontWeight: "600",
            marginBottom: "1rem",
            textAlign: "center",
            color: "#FF69B4",
          }}
        >
          Manage Guardians
        </h2>

        {/* Add Guardian Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" }}>
          <input
            type="text"
            placeholder="Name (e.g., Mom, Dad)"
            value={newGuardianName}
            onChange={(e) => {
              setNewGuardianName(e.target.value);
              if (inputError) setInputError("");
            }}
            style={styles.input}
          />
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <input
              type="text"
              placeholder="Number or Email"
              value={newGuardianNumber}
              onChange={(e) => {
                setNewGuardianNumber(e.target.value);
                if (inputError) setInputError("");
              }}
              style={styles.input}
            />
            <button onClick={addGuardian} style={styles.addButton}>
              Add
            </button>
          </div>
          {inputError && <p style={{ color: "#F87171" }}>{inputError}</p>}
        </div>

        {/* Guardians List */}
        <h3 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem" }}>My Guardians</h3>
        {guardians.length === 0 ? (
          <p>No guardians added yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {guardians.map((g) => (
              <li key={g.id} style={styles.guardianItem}>
                {editingId === g.id ? (
                  <div style={{ display: "flex", gap: "0.5rem", flexGrow: 1 }}>
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      style={styles.input}
                    />
                    <input
                      type="text"
                      value={editingNumber}
                      onChange={(e) => setEditingNumber(e.target.value)}
                      style={styles.input}
                    />
                    <button onClick={saveEdit} style={styles.editButton}>Save</button>
                    <button onClick={cancelEdit} style={styles.cancelButton}>Cancel</button>
                  </div>
                ) : (
                  <>
                    <div style={styles.guardianInfo}>
                      <span style={styles.nameText}>{g.name}</span>
                      <span style={styles.numberText}>{g.number}</span>
                    </div>
                    <div style={styles.actions}>
                      <button
                        onClick={() => onSelectGuardian({ name: g.name, number: g.number })}
                        style={styles.selectButton}
                      >
                        Select
                      </button>
                      <button onClick={() => startEditing(g)} style={styles.editButton}>
                        Edit
                      </button>
                      <button onClick={() => deleteGuardian(g.id)} style={styles.deleteButton}>
                        Remove
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
