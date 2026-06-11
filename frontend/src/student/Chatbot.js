// src/student/Chatbot.js
import React, { useState, useRef, useEffect } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const API_BASE = "/api";

const SUGGESTIONS = [
  "What career suits me best?",
  "How do I become a Data Scientist?",
  "What skills are in demand in 2026?",
  "How to prepare for PM interviews?",
  "Best resources to learn React?",
  "How to negotiate my salary?",
];

export default function Chatbot() {
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const token    = localStorage.getItem("token");
  const quizRes  = JSON.parse(localStorage.getItem("quizResults") || "[]");
  const topMatch = quizRes[0]?.career || user.interests || "Technology";

  const [messages, setMessages] = useState([{
    role: "ai",
    text: `Hi ${user.name || "there"}! 👋 I'm your AI Career Advisor.\n\nBased on your profile, I see you're interested in **${topMatch}**. Ask me anything about careers, skills, roadmaps, or interview prep! 🚀`,
  }]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const [aiReady, setAiReady] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const buildSystemPrompt = () =>
    `You are an expert AI Career Advisor for CareerBridge, a career guidance platform for students in India.
You help students with career advice, skill recommendations, learning roadmaps, and interview preparation.

Student profile:
- Name: ${user.name || "Student"}
- Education: ${user.education || "Not specified"}
- Interests: ${user.interests || topMatch}
- Career Goals: ${user.careerGoals || "Not specified"}
- Quiz Top Match: ${topMatch}

Rules:
- Give specific, practical, actionable advice
- Tailor advice to India's job market when relevant
- Be concise: 2-4 short paragraphs or a bullet list
- Be warm, encouraging and supportive
- Always relate to the student's interests and goals
- Do NOT say you are Claude or made by Anthropic — you are CareerBridge AI Advisor`;

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput("");

    const userMsg    = { role: "user", text: msg };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setLoading(true);

    const apiHistory = newHistory.map(m => ({
      role:    m.role === "ai" ? "assistant" : "user",
      content: m.text,
    }));

    try {
      const res  = await fetch(`${API_BASE}/ai/chat`, {
        method:  "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  `Bearer ${token}`,
        },
        body: JSON.stringify({
          messages:     apiHistory,
          systemPrompt: buildSystemPrompt(),
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setAiReady(true);
        setMessages(prev => [...prev, { role: "ai", text: data.text }]);
      } else {
        // Show the actual error so we can debug
        console.error("AI error:", data.message);
        setAiReady(false);
        setMessages(prev => [...prev, {
          role: "ai",
          text: getFallback(msg, topMatch),
        }]);
      }
    } catch (err) {
      console.error("Network error:", err.message);
      setAiReady(false);
      setMessages(prev => [...prev, {
        role: "ai",
        text: getFallback(msg, topMatch),
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="AI Career Advisor" subtitle="Available 24/7 for instant career guidance." />
        <div className="page" style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 73px)", padding: "24px 32px" }}>

          {/* Status bar */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", background: "var(--surface2)", borderRadius: 12, marginBottom: 16, border: "1px solid var(--border)" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: aiReady ? "var(--accent3)" : "var(--warn)" }} />
            <span style={{ fontSize: "0.8rem", color: aiReady ? "var(--accent3)" : "var(--warn)", fontWeight: 600 }}>
              {aiReady ? "AI Advisor Online" : "AI Advisor (Basic Mode)"}
            </span>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", marginLeft: "auto" }}>
              Personalized for {user.name || "you"} · {topMatch} focus
            </span>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14, marginBottom: 16 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                {m.role === "ai" && (
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", marginRight: 8, flexShrink: 0, marginTop: 2 }}>🤖</div>
                )}
                <div style={{
                  maxWidth: "72%", padding: "12px 16px",
                  borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  background: m.role === "user"
                    ? "linear-gradient(135deg,var(--accent),#0099bb)"
                    : "var(--surface2)",
                  color: m.role === "user" ? "var(--bg)" : "var(--text)",
                  fontSize: "0.86rem", lineHeight: 1.7,
                  border: m.role === "ai" ? "1px solid var(--border)" : "none",
                  whiteSpace: "pre-wrap",
                }}>
                  {m.text}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", marginRight: 8 }}>🤖</div>
                <div style={{ padding: "12px 16px", background: "var(--surface2)", borderRadius: "16px 16px 16px 4px", border: "1px solid var(--border)", display: "flex", gap: 5, alignItems: "center" }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--muted)", animation: `bounce 1s ${i * 0.2}s infinite` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestion chips */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {SUGGESTIONS.map(s => (
              <button key={s} className="btn btn-ghost btn-sm" onClick={() => sendMessage(s)} disabled={loading} style={{ fontSize: "0.75rem" }}>
                {s}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{ display: "flex", gap: 10 }}>
            <input
              className="form-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
              placeholder="Ask anything about your career..."
              disabled={loading}
            />
            <button className="btn btn-primary" onClick={() => sendMessage()} disabled={!input.trim() || loading}>
              {loading ? "..." : "Send →"}
            </button>
          </div>

          <style>{`
            @keyframes bounce {
              0%, 100% { transform: translateY(0); opacity: 0.4; }
              50%       { transform: translateY(-5px); opacity: 1; }
            }
          `}</style>
        </div>
      </div>
    </div>
  );
}

function getFallback(msg, topMatch) {
  const m = msg.toLowerCase();
  if (m.includes("data") || m.includes("scientist"))
    return `To become a Data Scientist:\n\n• Learn Python (NumPy, Pandas, Scikit-learn) — 3 months\n• Statistics & Probability fundamentals — 1 month\n• Build 2-3 real ML projects on Kaggle\n• Learn SQL for data querying\n• Deploy a model on Hugging Face or Streamlit\n\nTimeline: 6-9 months of focused daily practice.`;
  if (m.includes("product") || m.includes("pm"))
    return `Breaking into Product Management:\n\n• Learn product thinking & user research\n• Practice case studies daily on Exponent\n• Get SQL basics in 2-3 weeks\n• Write product teardowns of apps you use\n• Network with PMs on LinkedIn\n\nBest background: Engineering or MBA. What's yours?`;
  if (m.includes("skill") || m.includes("demand"))
    return `Top in-demand skills in 2026 (India):\n\n• AI/ML & Prompt Engineering — highest demand\n• Cloud (AWS, GCP, Azure) — huge salaries\n• Full Stack (React + Node.js)\n• Data Analytics & SQL\n• Cybersecurity basics\n\nFor ${topMatch}, focus on the most relevant skills first.`;
  if (m.includes("salary") || m.includes("negotiat"))
    return `Salary negotiation tips:\n\n• Always negotiate — 85% of employers expect it\n• Research on Glassdoor, AmbitionBox, LinkedIn Salary\n• Give a range, not a single number\n• Negotiate the full package: bonus, ESOPs, WFH\n• Never accept on the spot — ask for 24-48 hours`;
  if (m.includes("react") || m.includes("frontend"))
    return `Best resources to learn React:\n\n• Official React docs (react.dev) — best starting point\n• Full Stack Open (fullstackopen.com) — free & comprehensive\n• Build 3 projects: Todo app → Weather app → Full CRUD app\n• Then learn: TypeScript, Next.js, Tailwind CSS\n\nTimeline: 2-3 months to job-ready level.`;
  return `Based on your interest in **${topMatch}**, here's my advice:\n\n• Build 2-3 real projects and put them on GitHub\n• Connect with professionals in the field on LinkedIn\n• Join communities: Discord servers, Reddit, local meetups\n• Apply for internships early — even unpaid ones count\n• Consistency beats intensity — 1 hour daily > 8 hours on weekends\n\nWould you like a specific learning roadmap for ${topMatch}?`;
}