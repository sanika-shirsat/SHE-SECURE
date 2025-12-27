// src/components/WomensLaw.js
import React, { useState } from "react";
import { FaGavel, FaShieldAlt, FaPhoneAlt, FaFilePdf, FaLink, FaVideo } from "react-icons/fa";

export default function WomensLaw() {
  const [faqOpen, setFaqOpen] = useState(null);

  const toggleFaq = (index) => setFaqOpen(faqOpen === index ? null : index);

  const laws = [
    { title: "Domestic Violence Act (2005)", desc: "Protection for women against physical, emotional, or sexual abuse." },
    { title: "Dowry Prohibition Act (1961)", desc: "Dowry is illegal. Any demand or giving of dowry is punishable by law." },
    { title: "Sexual Harassment at Workplace (POSH Act, 2013)", desc: "Ensures women have a safe workplace free from harassment." },
    { title: "Protection of Children from Sexual Offences (POCSO) Act", desc: "Protects children against sexual abuse and exploitation." },
    { title: "Right to Equal Pay & Employment Rights", desc: "Women are entitled to equal pay for equal work and non-discriminatory treatment." },
    { title: "Indecent Representation of Women (Prohibition) Act", desc: "Prevents portrayal of women in indecent advertisements or publications." },
    { title: "Criminal Law (Amendment) Act", desc: "Covers stricter punishments for sexual offenses, assault, and harassment." },
    { title: "Protection from Trafficking", desc: "Laws safeguarding women against trafficking and exploitation." }
  ];

  const faqs = [
    { q: "What to do in case of domestic violence?", a: "Contact local police or a women's cell immediately and file an FIR. Seek legal support from NGOs if needed." },
    { q: "Can I report harassment anonymously?", a: "Yes, some complaints can be filed anonymously through NCW or accredited NGO helplines." },
    { q: "Where can I get legal support?", a: "Legal aid can be obtained from NCW, District Legal Services Authority, or accredited NGOs." },
    { q: "What should I do if I feel unsafe outside?", a: "Move to a public area, contact guardians or helplines, and use self-defense techniques if necessary." }
  ];

  const helplines = [
    { name: "Women Helpline", number: "181" },
    { name: "Police Emergency", number: "100" },
    { name: "NCW", number: "011-26942369" },
    { name: "Childline", number: "1098" },
    { name: "Legal Aid", number: "1800-345-1800" },
    { name: "Rape Crisis Helpline", number: "1091" }
  ];

  const resources = [
    { title: "Download Women’s Rights Guide", link: "#", icon: <FaFilePdf /> },
    { title: "NCW Complaint Portal", link: "https://ncw.nic.in/", icon: <FaLink /> },
    { title: "Self-Defense Video Tips", link: "https://www.youtube.com/watch?v=jAh0cU1J5zk", icon: <FaVideo /> },
  ];

  return (
    <div style={{ fontFamily: "Poppins, sans-serif", padding: "20px", maxWidth: "800px", margin: "auto" }}>
      {/* Header */}
      <div style={{ marginBottom: "20px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#4c1d95" }}>Women’s Law & Rights</h1>
        <p style={{ fontSize: "16px", color: "#374151" }}>Know your rights, stay informed and protected.</p>
      </div>

      {/* Laws Section */}
      <div style={{ marginBottom: "25px" }}>
        <h2 style={{ fontSize: "22px", color: "#6b21a8", marginBottom: "12px" }}>Key Laws</h2>
        <div style={{ display: "grid", gap: "12px" }}>
          {laws.map((law, idx) => (
            <div key={idx} style={{ backgroundColor: "#f3e8ff", padding: "15px", borderRadius: "12px", boxShadow: "0 2px 6px rgba(0,0,0,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: "600", color: "#4c1d95" }}>
                <FaGavel /> {law.title}
              </div>
              <p style={{ marginTop: "5px", fontSize: "14px", color: "#4b5563" }}>{law.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Helplines */}
      <div style={{ marginBottom: "25px" }}>
        <h2 style={{ fontSize: "22px", color: "#6b21a8", marginBottom: "12px" }}>Important Helplines</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {helplines.map((line, idx) => (
            <div key={idx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fce7f3", padding: "12px", borderRadius: "10px", color: "#9d174d", fontWeight: "500", fontSize: "14px" }}>
              <span><FaPhoneAlt /> {line.name}</span>
              <span>{line.number}</span>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div style={{ marginBottom: "25px" }}>
        <h2 style={{ fontSize: "22px", color: "#6b21a8", marginBottom: "12px" }}>FAQs</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {faqs.map((faq, idx) => (
            <div key={idx} style={{ backgroundColor: "#ede9fe", padding: "12px", borderRadius: "10px", cursor: "pointer" }} onClick={() => toggleFaq(idx)}>
              <div style={{ fontWeight: "600", color: "#4c1d95" }}>{faq.q}</div>
              {faqOpen === idx && <p style={{ marginTop: "5px", fontSize: "14px", color: "#4b5563" }}>{faq.a}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Resources */}
      <div>
        <h2 style={{ fontSize: "22px", color: "#6b21a8", marginBottom: "12px" }}>Resources & Guides</h2>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          {resources.map((res, idx) => (
            <a key={idx} href={res.link} target="_blank" rel="noreferrer" style={{ backgroundColor: "#f3e8ff", padding: "10px 15px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "6px", color: "#4c1d95", fontWeight: "500", textDecoration: "none" }}>
              {res.icon} {res.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
