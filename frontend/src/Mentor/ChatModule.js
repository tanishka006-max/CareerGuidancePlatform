// src/Mentor/ChatModule.js
import React, { useState, useRef, useEffect } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const CONVERSATIONS = [
  { id: 1, student: "Anjali K.", initials: "AK", last: "Thank you for the resources!", time: "2m", unread: 2, color: "#00d4ff" },
  { id: 2, student: "Rohan M.", initials: "RM", last: "What time works for you?", time: "1hr", unread: 0, color: "#7c3aed" },
  { id: 3, student: "Deepa S.", initials: "DS", last: "Really helpful session!", time: "2d", unread: 0, color: "#10b981" },
];

const INIT_MSGS = {
  1: [{ role: "student", text: "Hi Arjun! I had a quick question about your resources." }, { role: "mentor", text: "Of course! What would you like to know?" }, { role: "student", text: "Thank you for the resources!" }],
  2: [{ role: "student", text: "Hello! What time works for you on Thursday?" }],
  3: [{ role: "student", text: "Really helpful session! Learned so much." }, { role: "mentor", text: "Great to hear! Keep practicing, you're doing well." }],
};

export default function ChatModule() {
  const [active, setActive] = useState(1);
  const [messages, setMessages] = useState(INIT_MSGS);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, active]);

  const send = () => {
    if (!input.trim()) return;
    setMessages(m => ({ ...m, [active]: [...(m[active] || []), { role: "mentor", text: input }] }));
    setInput("");
  };

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="Chat Module" subtitle="Message students before or after sessions." />
        <div className="page" style={{ padding: 0 }}>
          <div style={{ display: "flex", height: "calc(100vh - 73px)" }}>
            {/* Conversation list */}
            <div style={{ width: 280, borderRight: "1px solid var(--border)", overflowY: "auto", padding: 16 }}>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, marginBottom: 16, padding: "0 4px" }}>Conversations</div>
              {CONVERSATIONS.map(c => (
                <div key={c.id} onClick={() => setActive(c.id)} style={{ display: "flex", gap: 12, padding: "12px 8px", borderRadius: 12, cursor: "pointer", background: active === c.id ? "var(--surface2)" : "transparent", marginBottom: 4 }}>
                  <div className="avatar-circle avatar-sm" style={{ background: `${c.color}20`, color: c.color, flexShrink: 0 }}>{c.initials}</div>
                  <div style={{ flex: 1, overflow: "hidden" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{c.student}</span>
                      <span style={{ fontSize: "0.68rem", color: "var(--muted)" }}>{c.time}</span>
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.last}</div>
                  </div>
                  {c.unread > 0 && <div style={{ width: 18, height: 18, borderRadius: "50%", background: "var(--accent)", color: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.65rem", fontWeight: 700, flexShrink: 0 }}>{c.unread}</div>}
                </div>
              ))}
            </div>
            {/* Chat area */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
                <div className="avatar-circle avatar-sm" style={{ background: `${CONVERSATIONS.find(c => c.id === active)?.color}20`, color: CONVERSATIONS.find(c => c.id === active)?.color }}>
                  {CONVERSATIONS.find(c => c.id === active)?.initials}
                </div>
                <div style={{ fontWeight: 600 }}>{CONVERSATIONS.find(c => c.id === active)?.student}</div>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: 12 }}>
                {(messages[active] || []).map((m, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: m.role === "mentor" ? "flex-end" : "flex-start" }}>
                    <div style={{ maxWidth: "70%", padding: "10px 14px", borderRadius: m.role === "mentor" ? "14px 14px 4px 14px" : "14px 14px 14px 4px", background: m.role === "mentor" ? "linear-gradient(135deg,var(--accent2),#5b21b6)" : "var(--surface2)", color: m.role === "mentor" ? "white" : "var(--text)", fontSize: "0.85rem", lineHeight: 1.5, border: m.role === "student" ? "1px solid var(--border)" : "none" }}>
                      {m.text}
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <div style={{ padding: "14px 20px", borderTop: "1px solid var(--border)", display: "flex", gap: 10 }}>
                <input className="form-input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Type a message..." />
                <button className="btn btn-primary" onClick={send} disabled={!input.trim()}>Send</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}