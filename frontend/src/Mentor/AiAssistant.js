// src/Mentor/AiAssistant.js
import React, { useState, useRef, useEffect } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const SUGGESTIONS = [
  { label: "Best time slots this week?", query: "slots" },
  { label: "How can I improve my rating?", query: "rating" },
  { label: "Summarize student profile", query: "student" },
  { label: "Draft session agenda", query: "agenda" },
];

const RESPONSES = {
  slots: "📅 Based on your booking history:\n• Tuesday 3–6 PM (70% of bookings)\n• Thursday 3–5 PM (high completion rate)\n• Friday 10 AM–12 PM\n\nI recommend keeping these windows open for maximum bookings.",
  rating: "⭐ To improve your rating:\n1. Send pre-session resources 24hrs in advance\n2. End sessions with clear written action items\n3. Follow up within 48hrs after each session\n4. Ask students to share goals upfront\n\nYour current 4.9 is excellent — consistency is key!",
  student: "📊 Anjali K.'s Profile:\n• Quiz Score: 82/100 — Strong analytical mindset\n• Roadmap: Data Scientist (64% complete)\n• Strengths: Statistics, Python basics\n• Needs: Data Wrangling, ML frameworks\n\nSuggested focus: hands-on Pandas exercises + mini project outline.",
  agenda: "📋 Suggested Agenda for Anjali K.:\n\n1. Welcome & goal check-in (5 min)\n2. Roadmap progress review (10 min)\n3. Live: Data Wrangling with Pandas (20 min)\n4. Q&A (10 min)\n5. Next milestone assignment (10 min)\n6. Wrap-up (5 min)\n\nTotal: 60 minutes",
  default: "I'm here to help you mentor better! I can suggest time slots, summarize student profiles, draft agendas, or give rating tips. What do you need?",
};

function getResp(msg) {
  const m = msg.toLowerCase();
  if (m.includes("slot") || m.includes("time")) return RESPONSES.slots;
  if (m.includes("rating") || m.includes("improve")) return RESPONSES.rating;
  if (m.includes("student") || m.includes("profile") || m.includes("anjali")) return RESPONSES.student;
  if (m.includes("agenda") || m.includes("session plan") || m.includes("schedule")) return RESPONSES.agenda;
  return RESPONSES.default;
}

export default function AiAssistant() {
  const token = localStorage.getItem("token");
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi Arjun! I'm your AI mentor assistant. I can help you optimize your schedule, prepare for sessions, and improve your performance. How can I help today?" }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [aiReady, setAiReady] = useState(true);
  const bottomRef = useRef(null);
  const API_BASE = "/api";

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setMessages(m => [...m, { role: "user", text: msg }]);
    setInput("");
    setTyping(true);
    try {
      const apiHistory = [...messages, { role: "user", text: msg }].map(m => ({
        role: m.role === "ai" ? "assistant" : "user",
        content: m.text,
      }));
      const res = await fetch(`${API_BASE}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          systemPrompt: "You are a helpful AI assistant for mentors on CareerBridge. Provide concise, actionable guidance about mentoring, scheduling, and session preparation.",
          messages: apiHistory,
        }),
      });
      const data = await res.json();
      setTyping(false);
      if (res.ok && data.success) {
        setAiReady(true);
        setMessages(m => [...m, { role: "ai", text: data.text }]);
      } else {
        setAiReady(false);
        setMessages(m => [...m, { role: "ai", text: getResp(msg) }]);
      }
    } catch {
      setTyping(false);
      setAiReady(false);
      setMessages(m => [...m, { role: "ai", text: getResp(msg) }]);
    }
  };

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="AI Assistant" subtitle="Your personal AI powered mentoring assistant." />
        <div className="page" style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 73px)", padding: "24px 32px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", background: "var(--surface2)", borderRadius: 10, border: "1px solid var(--border)", marginBottom: 16 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: aiReady ? "var(--accent3)" : "var(--warn)", animation: "pulse 1.5s infinite" }} />
            <span style={{ fontSize: "0.78rem", color: aiReady ? "var(--accent3)" : "var(--warn)", fontWeight: 600 }}>
              {aiReady ? "AI Assistant Online" : "AI Assistant (Basic Mode)"}
            </span>
          </div>

          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14, marginBottom: 16 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                {m.role === "ai" && (
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg,var(--accent2),#5b21b6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", marginRight: 8, flexShrink: 0 }}>🤖</div>
                )}
                <div style={{ maxWidth: "72%", padding: "12px 16px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: m.role === "user" ? "linear-gradient(135deg,var(--accent2),#5b21b6)" : "var(--surface2)", color: "var(--text)", fontSize: "0.85rem", lineHeight: 1.7, border: m.role === "ai" ? "1px solid var(--border)" : "none", whiteSpace: "pre-line" }}>
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: "linear-gradient(135deg,var(--accent2),#5b21b6)", display: "flex", alignItems: "center", justifyContent: "center" }}>🤖</div>
                <div style={{ padding: "12px 16px", background: "var(--surface2)", borderRadius: "16px 16px 16px 4px", border: "1px solid var(--border)", display: "flex", gap: 5 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--muted)", animation: `pulse 1s ${i * 0.2}s infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {SUGGESTIONS.map(s => (
              <button key={s.query} className="btn btn-ghost btn-sm" onClick={() => send(s.label)} style={{ fontSize: "0.75rem" }}>{s.label}</button>
            ))}
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <input className="form-input" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask your AI assistant anything..." />
            <button className="btn btn-secondary" onClick={() => send()} disabled={!input.trim()}>Send →</button>
          </div>
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>
        </div>
      </div>
    </div>
  );
}