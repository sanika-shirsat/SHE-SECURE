import React, { useState } from "react";

export default function SafetyChatbot() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  // Demo responses for many questions
  const demoResponses = {
    "hello": "Hello! I’m your Safety Assistant 🤖. How can I help you today?",
    "hi": "Hi there! Stay safe 🙂. How can I assist?",
    "how are you?": "I’m just a bot, but I’m ready to help you!",
    "what is your name?": "I’m your Safety Assistant bot.",
    "i feel unsafe": "🚨 Please call the police or your nearest helpline immediately!",
    "help": "🆘 Help is on the way! Consider sharing your location with a trusted contact.",
    "sos": "🆘 SOS received! Contact emergency services now!",
    "what is sos?": "SOS is an emergency alert you can send to your guardians.",
    "how to stay safe?": "Always share your location with trusted contacts, avoid dark places, and stay alert.",
    "emergency contacts": "You can add friends, family, or neighbors as your emergency contacts.",
    "share location": "You can share your real-time location with your trusted contacts.",
    "who can i contact?": "You can contact local authorities or your trusted contacts in case of emergency.",
    "what is safe zone?": "Safe zones are areas you mark as secure for your safety.",
    "thank you": "You’re welcome! Stay safe 🙂",
    "default": [
      "Hmm… I’m not sure about that. Can you ask differently?",
      "I might not have all the answers, but I can assist with safety concerns!",
      "Interesting… tell me more!",
      "Safety is my priority. Can you rephrase your question?",
      "I’m here to help with anything related to your safety.",
      "Can you provide more details so I can assist?"
    ]
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    const userMessage = message;
    setChat(prev => [...prev, { sender: "user", text: userMessage }]);
    setMessage("");

    const lowerMsg = userMessage.toLowerCase();

    let reply = demoResponses[lowerMsg];
    if (!reply) {
      // pick a random fallback
      const fallback = demoResponses["default"];
      reply = fallback[Math.floor(Math.random() * fallback.length)];
    }

    setTimeout(() => {
      setChat(prev => [...prev, { sender: "bot", text: reply }]);
    }, 500); // small delay to simulate API response
  };

  const handleOpenChat = () => {
    setOpen(prev => !prev);
    if (!open && chat.length === 0) {
      setChat([
        { sender: "bot", text: "Hi! I’m your Safety Assistant 🤖. Ask me anything or type 'help' if you feel unsafe." },
      ]);
    }
  };

  return (
    <>
      {/* Floating chat button */}
      <div
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          cursor: "pointer",
          zIndex: 1000,
          fontSize: 50,
        }}
        onClick={handleOpenChat}
        title="Safety Chatbot"
      >
        🤖
      </div>

      {/* Chat window */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 90,
            right: 20,
            width: 350,
            maxHeight: 500,
            backgroundColor: "#fff",
            borderRadius: 10,
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            zIndex: 1000,
          }}
        >
          <div style={{ padding: 10, borderBottom: "1px solid #ddd", fontWeight: "bold" }}>
            Safety Assistant
          </div>
          <div style={{ flex: 1, padding: 10, overflowY: "auto" }}>
            {chat.map((c, idx) => (
              <div
                key={idx}
                style={{
                  textAlign: c.sender === "user" ? "right" : "left",
                  margin: "5px 0",
                  backgroundColor: c.sender === "user" ? "#6a0dad" : "#f1f1f1",
                  color: c.sender === "user" ? "#fff" : "#000",
                  padding: "8px 12px",
                  borderRadius: 10,
                  display: "inline-block",
                  maxWidth: "80%",
                  wordWrap: "break-word",
                }}
              >
                {c.text}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", borderTop: "1px solid #ddd" }}>
            <input
              style={{ flex: 1, border: "none", padding: 10, outline: "none" }}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Type your message..."
              onKeyDown={e => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage} style={{ padding: "0 12px" }}>
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
