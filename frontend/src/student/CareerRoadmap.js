// src/student/CareerRoadmap.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";
import { useNavigate } from "react-router-dom";

const ALL_PATHS = {
  "Data Science": {
    mentor: { name: "Arjun Mehta",  role: "Sr. Data Scientist @ Google",   initials: "AM", color: "var(--accent)",  id: 1 },
    resources: [
      { title: "Kaggle Learn: Python & ML",        type: "Course"        },
      { title: "Hands-On ML — Aurélien Géron",     type: "Book"          },
      { title: "StatQuest YouTube Channel",         type: "Video"         },
    ],
    steps: [
      { step: "Python Basics",        desc: "Variables, loops, functions, OOP, file handling",         status: "done",   duration: "3 weeks" },
      { step: "Statistics & Math",    desc: "Probability, distributions, hypothesis testing",           status: "done",   duration: "3 weeks" },
      { step: "Data Wrangling",       desc: "Pandas, NumPy, data cleaning, exploratory analysis",      status: "active", duration: "3 weeks" },
      { step: "Machine Learning",     desc: "Scikit-learn, regression, classification, clustering",    status: "todo",   duration: "6 weeks" },
      { step: "Deep Learning",        desc: "Neural networks, CNNs, TensorFlow / PyTorch",             status: "todo",   duration: "5 weeks" },
      { step: "Portfolio Projects",   desc: "3 end-to-end projects on Kaggle + GitHub",               status: "todo",   duration: "4 weeks" },
    ],
  },
  "Product Management": {
    mentor: { name: "Priya Sharma", role: "Product Manager @ Flipkart",    initials: "PS", color: "var(--accent2)", id: 2 },
    resources: [
      { title: "Inspired — Marty Cagan",            type: "Book"   },
      { title: "Lenny's Newsletter",                 type: "Blog"   },
      { title: "Exponent PM Interview Prep",         type: "Course" },
    ],
    steps: [
      { step: "Product Fundamentals",  desc: "Product lifecycle, PRDs, user stories, OKRs",           status: "done",   duration: "2 weeks" },
      { step: "User Research",         desc: "User interviews, surveys, persona creation",             status: "active", duration: "3 weeks" },
      { step: "Agile & Scrum",         desc: "Sprint planning, Jira, retrospectives",                  status: "todo",   duration: "2 weeks" },
      { step: "Data & Analytics",      desc: "SQL basics, A/B testing, funnel analysis",               status: "todo",   duration: "4 weeks" },
      { step: "PM Case Studies",       desc: "Product sense, estimation, strategy frameworks",         status: "todo",   duration: "4 weeks" },
      { step: "Build a Product",       desc: "Launch a small product or feature end-to-end",           status: "todo",   duration: "4 weeks" },
    ],
  },
  "UX Design": {
    mentor: { name: "Karan Joshi",  role: "UX Lead @ Adobe",               initials: "KJ", color: "var(--accent3)", id: 3 },
    resources: [
      { title: "Don't Make Me Think — Krug",        type: "Book"     },
      { title: "Figma Crash Course (YouTube)",      type: "Video"    },
      { title: "Google UX Design Certificate",      type: "Course"   },
    ],
    steps: [
      { step: "Design Fundamentals",  desc: "Typography, color theory, layout, grids",                status: "done",   duration: "2 weeks" },
      { step: "User Research",        desc: "User personas, journey maps, usability tests",            status: "active", duration: "3 weeks" },
      { step: "Wireframing",          desc: "Low-fi wireframes, information architecture",             status: "todo",   duration: "2 weeks" },
      { step: "Figma Mastery",        desc: "High-fi prototypes, auto-layout, components",             status: "todo",   duration: "3 weeks" },
      { step: "Case Studies",         desc: "3 portfolio case studies: problem → solution",            status: "todo",   duration: "5 weeks" },
    ],
  },
  "Web Development": {
    mentor: { name: "Ananya Roy",   role: "Full Stack Engineer @ Amazon",  initials: "AR", color: "#06b6d4",        id: 6 },
    resources: [
      { title: "The Odin Project (free)",           type: "Course"        },
      { title: "JavaScript.info",                   type: "Documentation" },
      { title: "fullstackopen.com",                 type: "Course"        },
    ],
    steps: [
      { step: "HTML & CSS",           desc: "Semantic HTML, Flexbox, Grid, responsive design",         status: "done",   duration: "3 weeks" },
      { step: "JavaScript",           desc: "ES6+, DOM manipulation, async/await, fetch API",          status: "done",   duration: "4 weeks" },
      { step: "React.js",             desc: "Components, hooks, state management, routing",            status: "active", duration: "5 weeks" },
      { step: "Node.js & Express",    desc: "REST APIs, middleware, authentication",                   status: "todo",   duration: "4 weeks" },
      { step: "MongoDB & Databases",  desc: "NoSQL, Mongoose, data modelling",                         status: "todo",   duration: "3 weeks" },
      { step: "Deploy Full Stack App",desc: "Git, CI/CD, Vercel, Railway, environment variables",      status: "todo",   duration: "2 weeks" },
    ],
  },
  "Finance": {
    mentor: { name: "Rahul Gupta",  role: "Finance Analyst @ HDFC",        initials: "RG", color: "var(--warn)",   id: 5 },
    resources: [
      { title: "Investopedia Academy",              type: "Course" },
      { title: "CFA Institute Study Guide",         type: "Book"   },
      { title: "WSJ Markets & Bloomberg",           type: "News"   },
    ],
    steps: [
      { step: "Financial Basics",     desc: "P&L, balance sheet, cash flow statements",               status: "done",   duration: "3 weeks" },
      { step: "Excel Mastery",        desc: "Financial modelling, VLOOKUP, pivot tables, DCF",        status: "active", duration: "4 weeks" },
      { step: "Equity Research",      desc: "Company valuation, ratio analysis, sector reports",      status: "todo",   duration: "4 weeks" },
      { step: "CFA Level 1 Prep",     desc: "Ethics, quantitative methods, economics, FRA",           status: "todo",   duration: "8 weeks" },
      { step: "Mock Analyst Reports", desc: "Write 2 real equity research reports",                   status: "todo",   duration: "3 weeks" },
    ],
  },
};

// ── Determine which paths to show based on quiz/interests ─────
function getOrderedPaths(user) {
  const quizResults = JSON.parse(localStorage.getItem("quizResults") || "[]");

  // If quiz taken, order paths by quiz score
  if (quizResults.length > 0) {
    const quizOrder = quizResults.map(r => r.career).filter(c => ALL_PATHS[c]);
    const rest = Object.keys(ALL_PATHS).filter(p => !quizOrder.includes(p));
    return [...quizOrder, ...rest];
  }

  // If interests set, put matching path first
  const interest = (user.interests || "").toLowerCase();
  if (interest) {
    const sorted = Object.keys(ALL_PATHS).sort((a, b) => {
      const aMatch = a.toLowerCase().includes(interest) || interest.includes(a.toLowerCase().split(" ")[0]) ? 1 : 0;
      const bMatch = b.toLowerCase().includes(interest) || interest.includes(b.toLowerCase().split(" ")[0]) ? 1 : 0;
      return bMatch - aMatch;
    });
    return sorted;
  }

  return Object.keys(ALL_PATHS);
}

export default function CareerRoadmap() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const quizRes  = JSON.parse(localStorage.getItem("quizResults") || "[]");

  const orderedPaths = getOrderedPaths(user);
  const [selected, setSelected] = useState(orderedPaths[0]);

  const pathData = ALL_PATHS[selected];
  const steps    = pathData.steps;
  const done     = steps.filter(s => s.status === "done").length;
  const progress = Math.round((done / steps.length) * 100);
  const topMatch = quizRes.find(r => r.career === selected);

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar
          title="Career Roadmap"
          subtitle={quizRes.length > 0 ? `Ordered by your quiz results · Top match: ${orderedPaths[0]}` : user.interests ? `Based on your interest: ${user.interests}` : "Your step-by-step career guide"}
        />
        <div className="page">

          {/* Personalization banner */}
          {quizRes.length > 0 && (
            <div className="alert alert-info mb" style={{ marginBottom: 20 }}>
              🎯 Paths ordered by your quiz results. Your top match is <strong>{orderedPaths[0]}</strong> ({quizRes[0]?.match}% match).
              <span style={{ marginLeft: 8, cursor: "pointer", color: "var(--accent)", fontSize: "0.8rem" }} onClick={() => navigate("/student/quiz")}>Retake quiz →</span>
            </div>
          )}

          <div className="grid-2">
            <div>
              {/* Path Tabs */}
              <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                {orderedPaths.map((p, i) => {
                  const qr = quizRes.find(r => r.career === p);
                  return (
                    <button key={p} className={`btn btn-sm ${selected === p ? "btn-primary" : "btn-ghost"}`} onClick={() => setSelected(p)}>
                      {i === 0 && quizRes.length > 0 ? "🏆 " : ""}{p}{qr ? ` ${qr.match}%` : ""}
                    </button>
                  );
                })}
              </div>

              {/* Progress Card */}
              <div className="card mb">
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <div className="section-title">{selected} Path</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {topMatch && <span className="badge badge-green">{topMatch.match}% Quiz Match</span>}
                    <span className="badge badge-blue">{progress}% Complete</span>
                  </div>
                </div>
                <div className="progress-bar progress-h8 mb-sm">
                  <div className="progress-fill blue" style={{ width: `${progress}%` }} />
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{done} of {steps.length} milestones completed</div>
              </div>

              {/* Steps */}
              {steps.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.75rem", fontWeight: 700, flexShrink: 0,
                      background: s.status === "done" ? "var(--accent3)" : s.status === "active" ? "linear-gradient(135deg,var(--accent),var(--accent2))" : "var(--surface2)",
                      border: s.status === "todo" ? "2px dashed var(--border)" : "none",
                      color: s.status === "todo" ? "var(--muted)" : "var(--bg)",
                    }}>
                      {s.status === "done" ? "✓" : i + 1}
                    </div>
                    {i < steps.length - 1 && <div style={{ width: 2, height: 32, background: s.status === "done" ? "var(--accent3)" : "var(--border)", marginTop: 4 }} />}
                  </div>
                  <div style={{ flex: 1, paddingBottom: 28 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <span style={{ fontWeight: 600, color: s.status === "todo" ? "var(--muted)" : "var(--text)" }}>{s.step}</span>
                      <div style={{ display: "flex", gap: 6 }}>
                        <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{s.duration}</span>
                        {s.status === "active" && <span className="badge badge-blue">In Progress</span>}
                        {s.status === "done"   && <span className="badge badge-green">Done</span>}
                      </div>
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text2)" }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Panel */}
            <div>
              {/* Resources */}
              <div className="card mb">
                <div className="section-head mb"><div className="section-title">📚 Resources for {selected}</div></div>
                {pathData.resources.map((r, i) => (
                  <div key={i} style={{ padding: "10px 0", borderBottom: i < pathData.resources.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <div style={{ fontWeight: 500, fontSize: "0.85rem" }}>{r.title}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                      <span className="badge badge-purple">{r.type}</span>
                      <span style={{ fontSize: "0.75rem", color: "var(--accent)", cursor: "pointer" }}>Open →</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mentor */}
              <div className="card">
                <div className="section-head mb"><div className="section-title">🧑‍💼 Recommended Mentor</div></div>
                <div style={{ textAlign: "center" }}>
                  <div className="avatar-circle avatar-lg" style={{ background: `${pathData.mentor.color}20`, color: pathData.mentor.color, margin: "0 auto 10px" }}>
                    {pathData.mentor.initials}
                  </div>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>{pathData.mentor.name}</div>
                  <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 16 }}>{pathData.mentor.role}</div>
                  <button className="btn btn-primary btn-sm" style={{ width: "100%", justifyContent: "center" }} onClick={() => navigate(`/student/book/${pathData.mentor.id}`)}>
                    Book a Session
                  </button>
                </div>
              </div>

              {/* Take quiz CTA if not taken */}
              {quizRes.length === 0 && (
                <div className="card mt" style={{ textAlign: "center", marginTop: 16 }}>
                  <div style={{ fontSize: "1.5rem", marginBottom: 8 }}>🎯</div>
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>Get a Personalized Roadmap</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: 12 }}>Take the quiz to see which career path fits you best.</div>
                  <button className="btn btn-primary btn-sm" style={{ width: "100%", justifyContent: "center" }} onClick={() => navigate("/student/quiz")}>
                    Take Career Quiz →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}