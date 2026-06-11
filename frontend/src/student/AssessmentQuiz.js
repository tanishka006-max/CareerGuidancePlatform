// src/student/AssessmentQuiz.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";
import { useNavigate } from "react-router-dom";

// ── Each question maps answers to career scores ───────────────
const QUESTIONS = [
  {
    q:    "What type of work excites you the most?",
    cat:  "Interest",
    opts: [
      { text: "Analyzing data to find patterns and insights",  scores: { DS: 3, PM: 1, UX: 0, WD: 1, FIN: 0 } },
      { text: "Building products and solving user problems",    scores: { DS: 0, PM: 3, UX: 1, WD: 1, FIN: 0 } },
      { text: "Designing beautiful and intuitive interfaces",  scores: { DS: 0, PM: 1, UX: 3, WD: 0, FIN: 0 } },
      { text: "Writing code and building applications",        scores: { DS: 1, PM: 0, UX: 0, WD: 3, FIN: 0 } },
      { text: "Managing investments and financial models",     scores: { DS: 1, PM: 0, UX: 0, WD: 0, FIN: 3 } },
    ],
  },
  {
    q:    "Which subject did you enjoy most in school or college?",
    cat:  "Background",
    opts: [
      { text: "Mathematics and Statistics",          scores: { DS: 3, PM: 0, UX: 0, WD: 1, FIN: 2 } },
      { text: "Computer Science / Programming",      scores: { DS: 2, PM: 0, UX: 0, WD: 3, FIN: 0 } },
      { text: "Business / Management / Economics",   scores: { DS: 0, PM: 3, UX: 0, WD: 0, FIN: 2 } },
      { text: "Arts / Design / Psychology",          scores: { DS: 0, PM: 1, UX: 3, WD: 0, FIN: 0 } },
      { text: "Finance / Commerce / Accounting",     scores: { DS: 1, PM: 0, UX: 0, WD: 0, FIN: 3 } },
    ],
  },
  {
    q:    "How do you prefer to spend your working hours?",
    cat:  "Work Style",
    opts: [
      { text: "Running experiments and building models",       scores: { DS: 3, PM: 0, UX: 0, WD: 1, FIN: 0 } },
      { text: "Talking to users and defining strategy",       scores: { DS: 0, PM: 3, UX: 1, WD: 0, FIN: 0 } },
      { text: "Sketching wireframes and prototyping",         scores: { DS: 0, PM: 1, UX: 3, WD: 0, FIN: 0 } },
      { text: "Writing code and solving technical problems",  scores: { DS: 1, PM: 0, UX: 0, WD: 3, FIN: 0 } },
      { text: "Building financial models and reports",        scores: { DS: 1, PM: 0, UX: 0, WD: 0, FIN: 3 } },
    ],
  },
  {
    q:    "Which tools would you most like to master?",
    cat:  "Tools",
    opts: [
      { text: "Python, SQL, TensorFlow, Jupyter",            scores: { DS: 3, PM: 0, UX: 0, WD: 1, FIN: 0 } },
      { text: "Jira, Figma, Mixpanel, Amplitude",            scores: { DS: 0, PM: 3, UX: 1, WD: 0, FIN: 0 } },
      { text: "Figma, Adobe XD, Sketch, InVision",           scores: { DS: 0, PM: 0, UX: 3, WD: 0, FIN: 0 } },
      { text: "React, Node.js, MongoDB, Git",                scores: { DS: 0, PM: 0, UX: 0, WD: 3, FIN: 0 } },
      { text: "Excel, Bloomberg, Power BI, Tally",           scores: { DS: 1, PM: 0, UX: 0, WD: 0, FIN: 3 } },
    ],
  },
  {
    q:    "What kind of problems do you enjoy solving?",
    cat:  "Problem Solving",
    opts: [
      { text: "Why is this metric dropping? What predicts X?",          scores: { DS: 3, PM: 1, UX: 0, WD: 0, FIN: 0 } },
      { text: "Why do users drop off? How do we grow retention?",       scores: { DS: 1, PM: 3, UX: 1, WD: 0, FIN: 0 } },
      { text: "Why is this confusing? How do we make it delightful?",   scores: { DS: 0, PM: 1, UX: 3, WD: 0, FIN: 0 } },
      { text: "Why is this slow? How do we architect this better?",     scores: { DS: 0, PM: 0, UX: 0, WD: 3, FIN: 0 } },
      { text: "Is this investment worth it? What is the ROI here?",     scores: { DS: 1, PM: 0, UX: 0, WD: 0, FIN: 3 } },
    ],
  },
  {
    q:    "What is your ideal career outcome in 5 years?",
    cat:  "Goals",
    opts: [
      { text: "ML Engineer or AI Researcher at a top company",          scores: { DS: 3, PM: 0, UX: 0, WD: 1, FIN: 0 } },
      { text: "Senior Product Manager or VP of Product",                scores: { DS: 0, PM: 3, UX: 0, WD: 0, FIN: 0 } },
      { text: "Lead UX Designer or Design Director",                    scores: { DS: 0, PM: 0, UX: 3, WD: 0, FIN: 0 } },
      { text: "Senior Software Engineer or CTO",                        scores: { DS: 1, PM: 0, UX: 0, WD: 3, FIN: 0 } },
      { text: "Finance Manager, Investment Analyst, or CFO",            scores: { DS: 0, PM: 0, UX: 0, WD: 0, FIN: 3 } },
    ],
  },
  {
    q:    "Which of these excites you most to learn right now?",
    cat:  "Learning",
    opts: [
      { text: "Machine Learning, Deep Learning, Neural Networks",       scores: { DS: 3, PM: 0, UX: 0, WD: 0, FIN: 0 } },
      { text: "Product Strategy, A/B Testing, Growth Hacking",         scores: { DS: 0, PM: 3, UX: 0, WD: 0, FIN: 0 } },
      { text: "User Research, Visual Design, Interaction Design",      scores: { DS: 0, PM: 0, UX: 3, WD: 0, FIN: 0 } },
      { text: "System Design, APIs, Cloud Architecture",               scores: { DS: 0, PM: 0, UX: 0, WD: 3, FIN: 0 } },
      { text: "Equity Research, Financial Modelling, CFA",             scores: { DS: 0, PM: 0, UX: 0, WD: 0, FIN: 3 } },
    ],
  },
];

const CAREERS = {
  DS:  "Data Science",
  PM:  "Product Management",
  UX:  "UX Design",
  WD:  "Web Development",
  FIN: "Finance",
};

const CAREER_COLORS = {
  "Data Science":       "var(--accent)",
  "Product Management": "var(--accent2)",
  "UX Design":          "var(--accent3)",
  "Web Development":    "#06b6d4",
  "Finance":            "var(--warn)",
};

const MENTOR_MAP = {
  "Data Science":       { name: "Arjun Mehta",  role: "Sr. Data Scientist @ Google",  id: 1 },
  "Product Management": { name: "Priya Sharma", role: "Product Manager @ Flipkart",   id: 2 },
  "UX Design":          { name: "Karan Joshi",  role: "UX Lead @ Adobe",              id: 3 },
  "Web Development":    { name: "Ananya Roy",   role: "Full Stack Engineer @ Amazon", id: 6 },
  "Finance":            { name: "Rahul Gupta",  role: "Finance Analyst @ HDFC",       id: 5 },
};

function calcResults(answers) {
  const totals = { DS: 0, PM: 0, UX: 0, WD: 0, FIN: 0 };
  QUESTIONS.forEach((q, qi) => {
    const chosen = answers[qi];
    if (chosen !== undefined) {
      const opt = q.opts[chosen];
      Object.entries(opt.scores).forEach(([k, v]) => { totals[k] += v; });
    }
  });
  const max = Math.max(...Object.values(totals)) || 1;
  return Object.entries(totals)
    .map(([key, score]) => ({ career: CAREERS[key], match: Math.round((score / max) * 100) }))
    .sort((a, b) => b.match - a.match);
}

export default function AssessmentQuiz() {
  const navigate = useNavigate();
  const [current,   setCurrent]   = useState(0);
  const [answers,   setAnswers]   = useState({});
  const [completed, setCompleted] = useState(false);
  const [results,   setResults]   = useState([]);

  const select = (idx) => setAnswers(a => ({ ...a, [current]: idx }));

  const next = () => {
    if (current < QUESTIONS.length - 1) {
      setCurrent(c => c + 1);
    } else {
      const res = calcResults(answers);
      setResults(res);
      setCompleted(true);

      // Save to localStorage so roadmap & chatbot use it
      localStorage.setItem("quizCompleted", "true");
      localStorage.setItem("quizResults",   JSON.stringify(res));

      // Update user interests to top career
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({ ...user, interests: res[0]?.career || user.interests }));

      // Add notification
      const notifs = JSON.parse(localStorage.getItem("notifications") || "[]");
      notifs.unshift({ id: Date.now(), type: "quiz", msg: `Quiz complete! Top match: ${res[0]?.career} (${res[0]?.match}%)`, time: "Just now", read: false, path: "/student/quiz" });
      localStorage.setItem("notifications", JSON.stringify(notifs));
    }
  };

  const retake = () => {
    setCompleted(false); setCurrent(0); setAnswers({}); setResults([]);
    localStorage.removeItem("quizCompleted"); localStorage.removeItem("quizResults");
  };

  // ── Results ───────────────────────────────────────────────────
  if (completed) {
    const top    = results[0]?.career;
    const mentor = MENTOR_MAP[top];
    return (
      <div className="layout">
        <Sidebar role="student" />
        <div className="main-content">
          <Topbar title="Quiz Results" subtitle="Your personalized career match scores." />
          <div className="page">
            <div className="grid-2">
              <div className="card">
                <div style={{ textAlign: "center", marginBottom: 24 }}>
                  <div style={{ fontSize: "3rem", marginBottom: 8 }}>🎯</div>
                  <div style={{ fontFamily: "var(--font-head)", fontSize: "1.3rem", fontWeight: 800, marginBottom: 4 }}>Your Top Match: {top}!</div>
                  <div style={{ color: "var(--text2)", fontSize: "0.85rem" }}>Here are all your career compatibility scores:</div>
                </div>
                {results.map((r, i) => (
                  <div key={r.career} style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {i === 0 && <span className="badge badge-green">🏆 Best Match</span>}
                        <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{r.career}</span>
                      </div>
                      <span style={{ fontWeight: 700, color: CAREER_COLORS[r.career] }}>{r.match}%</span>
                    </div>
                    <div className="progress-bar progress-h8">
                      <div className="progress-fill blue" style={{ width: `${r.match}%`, background: CAREER_COLORS[r.career] }} />
                    </div>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
                  <button className="btn btn-ghost" style={{ flex: 1 }} onClick={retake}>Retake Quiz</button>
                  <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={() => navigate("/student/roadmap")}>View My Roadmap →</button>
                </div>
              </div>

              <div>
                <div className="card mb">
                  <div className="section-head mb"><div className="section-title">Recommended Mentor for {top}</div></div>
                  <div style={{ textAlign: "center", padding: "10px 0" }}>
                    <div className="avatar-circle avatar-lg" style={{ background: "rgba(0,212,255,0.15)", color: "var(--accent)", margin: "0 auto 12px" }}>
                      {mentor?.name.split(" ").map(w => w[0]).join("") || "M"}
                    </div>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{mentor?.name}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 16 }}>{mentor?.role}</div>
                    <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => navigate(`/student/book/${mentor?.id}`)}>
                      Book a Session
                    </button>
                  </div>
                </div>

                <div className="card">
                  <div className="section-head mb"><div className="section-title">Your Answers</div></div>
                  {QUESTIONS.map((q, i) => (
                    <div key={i} style={{ padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: "0.8rem" }}>
                      <div style={{ color: "var(--muted)", marginBottom: 2 }}>{q.cat}: {q.q.slice(0, 45)}...</div>
                      <div style={{ fontWeight: 500, color: "var(--accent)" }}>
                        {answers[i] !== undefined ? q.opts[answers[i]].text.slice(0, 50) : "—"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Quiz ──────────────────────────────────────────────────────
  const q        = QUESTIONS[current];
  const progress = ((current + (answers[current] !== undefined ? 1 : 0)) / QUESTIONS.length) * 100;

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="Career Assessment Quiz" subtitle="Answer honestly — there are no wrong answers!" />
        <div className="page" style={{ display: "flex", justifyContent: "center" }}>
          <div className="card" style={{ maxWidth: 620, width: "100%" }}>

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: "0.8rem" }}>
              <span style={{ color: "var(--muted)" }}>Question {current + 1} of {QUESTIONS.length}</span>
              <span className="badge badge-purple">{q.cat}</span>
            </div>

            {/* Progress dots */}
            <div style={{ display: "flex", gap: 5, marginBottom: 24 }}>
              {QUESTIONS.map((_, i) => (
                <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i < current ? "var(--accent3)" : i === current ? "var(--accent)" : "var(--border)", transition: "background 0.3s" }} />
              ))}
            </div>
            <div className="progress-bar progress-h6" style={{ marginBottom: 28 }}>
              <div className="progress-fill blue" style={{ width: `${progress}%` }} />
            </div>

            <div style={{ fontFamily: "var(--font-head)", fontSize: "1.1rem", fontWeight: 700, marginBottom: 24 }}>{q.q}</div>

            {q.opts.map((o, i) => (
              <div key={i} onClick={() => select(i)}
                style={{ padding: "13px 18px", border: `2px solid ${answers[current] === i ? "var(--accent)" : "var(--border)"}`, borderRadius: 12, cursor: "pointer", marginBottom: 10, fontSize: "0.88rem", background: answers[current] === i ? "rgba(0,212,255,0.08)" : "transparent", color: answers[current] === i ? "var(--accent)" : "var(--text)", transition: "all 0.2s", fontWeight: answers[current] === i ? 600 : 400, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ width: 26, height: 26, borderRadius: "50%", background: answers[current] === i ? "var(--accent)" : "var(--surface2)", color: answers[current] === i ? "var(--bg)" : "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>
                  {String.fromCharCode(65 + i)}
                </span>
                {o.text}
              </div>
            ))}

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
              <button className="btn btn-ghost" onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}>← Back</button>
              <button className="btn btn-primary" onClick={next} disabled={answers[current] === undefined}>
                {current === QUESTIONS.length - 1 ? "Submit Quiz ✓" : "Next →"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}