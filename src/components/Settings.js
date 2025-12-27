import React, { useState } from "react";
import { auth } from "../firebase";
import { updatePassword, updateEmail, deleteUser } from "firebase/auth";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const [status, setStatus] = useState("");
  const [emailToUpdate, setEmailToUpdate] = useState("");
  const [passwordToUpdate, setPasswordToUpdate] = useState("");
  const [language, setLanguage] = useState("en"); // Default language
  const [notifications, setNotifications] = useState({
    sosAlerts: true,
    geofenceAlerts: true,
  });

  const navigate = useNavigate();

  // 🌍 Translations
  const translations = {
    en: {
      title: "⚙️ Settings",
      changePassword: "Change Password",
      changeEmail: "Change Email",
      updatePassword: "Update Password",
      updateEmail: "Update Email",
      notifications: "Notification Settings",
      sosAlerts: "Enable SOS Alerts",
      geoAlerts: "Enable Geo-fence Alerts",
      general: "General Settings",
      language: "Language",
      account: "Account Management",
      deleteWarning: "This action is permanent and will delete all your data.",
      deleteButton: "Delete My Account",
    },
    hi: {
      title: "⚙️ सेटिंग्स",
      changePassword: "पासवर्ड बदलें",
      changeEmail: "ईमेल बदलें",
      updatePassword: "पासवर्ड अपडेट करें",
      updateEmail: "ईमेल अपडेट करें",
      notifications: "सूचना सेटिंग्स",
      sosAlerts: "SOS अलर्ट सक्षम करें",
      geoAlerts: "जियो-फेंस अलर्ट सक्षम करें",
      general: "सामान्य सेटिंग्स",
      language: "भाषा",
      account: "खाता प्रबंधन",
      deleteWarning: "यह क्रिया स्थायी है और आपका सारा डेटा हटा देगी।",
      deleteButton: "मेरा खाता हटाएं",
    },
  };

  const t = translations[language]; // Pick current language

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      setStatus("Error: You must be logged in to change your password.");
      return;
    }
    try {
      await updatePassword(user, passwordToUpdate);
      setStatus("Password updated successfully!");
      setPasswordToUpdate("");
    } catch (error) {
      setStatus(`Error updating password: ${error.message}`);
    }
  };

  const handleEmailChange = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      setStatus("Error: You must be logged in to change your email.");
      return;
    }
    try {
      await updateEmail(user, emailToUpdate);
      setStatus("Email updated successfully!");
      setEmailToUpdate("");
    } catch (error) {
      setStatus(`Error updating email: ${error.message}`);
    }
  };

  const handleNotificationChange = (e) => {
    setNotifications({
      ...notifications,
      [e.target.name]: e.target.checked,
    });
    setStatus("Notification settings updated locally.");
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      const user = auth.currentUser;
      if (user) {
        try {
          await deleteUser(user);
          navigate("/signup");
        } catch (error) {
          setStatus(`Error deleting account: ${error.message}`);
        }
      }
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 style={titleStyle}>{t.title}</h2>

        {status && <div style={statusStyle}>{status}</div>}

        {/* Change Password */}
        <div style={sectionStyle}>
          <h3 style={sectionHeadingStyle}>{t.changePassword}</h3>
          <form onSubmit={handlePasswordChange}>
            <input
              type="password"
              placeholder="Enter new password"
              value={passwordToUpdate}
              onChange={(e) => setPasswordToUpdate(e.target.value)}
              style={inputStyle}
              required
            />
            <button type="submit" style={buttonStyle}>
              {t.updatePassword}
            </button>
          </form>
        </div>

        {/* Change Email */}
        <div style={sectionStyle}>
          <h3 style={sectionHeadingStyle}>{t.changeEmail}</h3>
          <form onSubmit={handleEmailChange}>
            <input
              type="email"
              placeholder="Enter new email"
              value={emailToUpdate}
              onChange={(e) => setEmailToUpdate(e.target.value)}
              style={inputStyle}
              required
            />
            <button type="submit" style={buttonStyle}>
              {t.updateEmail}
            </button>
          </form>
        </div>

        {/* Notifications */}
        <div style={sectionStyle}>
          <h3 style={sectionHeadingStyle}>{t.notifications}</h3>
          <div style={settingItemStyle}>
            <label htmlFor="sosAlerts" style={labelStyle}>{t.sosAlerts}</label>
            <input
              type="checkbox"
              id="sosAlerts"
              name="sosAlerts"
              checked={notifications.sosAlerts}
              onChange={handleNotificationChange}
              style={checkboxStyle}
            />
          </div>
          <div style={settingItemStyle}>
            <label htmlFor="geofenceAlerts" style={labelStyle}>{t.geoAlerts}</label>
            <input
              type="checkbox"
              id="geofenceAlerts"
              name="geofenceAlerts"
              checked={notifications.geofenceAlerts}
              onChange={handleNotificationChange}
              style={checkboxStyle}
            />
          </div>
        </div>

        {/* General Settings */}
        <div style={sectionStyle}>
          <h3 style={sectionHeadingStyle}>{t.general}</h3>
          <div style={settingItemStyle}>
            <label htmlFor="language" style={labelStyle}>
              {t.language}
            </label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              style={{ ...inputStyle, width: "auto", margin: 0 }}
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
            </select>
          </div>
        </div>

        {/* Account Management */}
        <div>
          <h3 style={sectionHeadingStyle}>{t.account}</h3>
          <p style={{ color: "#6B7280", marginBottom: "1rem" }}>{t.deleteWarning}</p>
          <button onClick={handleDeleteAccount} style={deleteButton}>
            {t.deleteButton}
          </button>
        </div>
      </div>
    </div>
  );
}

const containerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "2rem",
  backgroundColor: "black",
  minHeight: "100vh",
  fontFamily: "Poppins, sans-serif",
};

const cardStyle = {
  width: "100%",
  maxWidth: "800px",
  backgroundColor: "#1a1a1a",
  padding: "2.5rem",
  borderRadius: "20px",
  boxShadow: "0 8px 30px rgba(0, 0, 0, 0.08)",
};

const titleStyle = {
  color: "#6A0DAD",
  fontSize: "1.8rem",
  marginBottom: "1.5rem",
  textAlign: "center",
};

const statusStyle = {
  textAlign: "center",
  marginBottom: "1rem",
  fontWeight: "500",
  color: "#056E3F",
};

const sectionStyle = {
  marginBottom: "2rem",
  borderBottom: "1px solid #E5E7EB",
  paddingBottom: "2rem",
};

const sectionHeadingStyle = {
  fontSize: "1.5rem",
  color: "#4B5563",
  marginBottom: "1rem",
};

const settingItemStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "1rem",
};

const inputStyle = {
  width: "100%",
  padding: "0.75rem",
  marginBottom: "1rem",
  borderRadius: "8px",
  border: "1px solid #D1D5DB",
  fontSize: "1rem",
  outline: "none",
};

const buttonStyle = {
  background: `linear-gradient(45deg, #FF69B4, #9370DB)`,
  color: "white",
  padding: "0.75rem",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  width: "100%",
  fontSize: "1rem",
  fontWeight: "bold",
};

const deleteButton = {
  background: "#DC2626",
  color: "white",
  padding: "0.75rem",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  width: "100%",
  fontSize: "1rem",
  fontWeight: "bold",
};

const labelStyle = {
  color: "#374151",
  fontSize: "1rem",
};

const checkboxStyle = {
  transform: "scale(1.2)",
  cursor: "pointer",
};
