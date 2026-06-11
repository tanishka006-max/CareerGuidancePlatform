// src/pages/MentorDashboard.js
import React from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar, Topbar, StatCard } from "../components/Sidebar";

export default function MentorDashboard() {
  const navigate = useNavigate();

  const upcomingSessions = [
    { student: "Anjali K.", topic: "Data Science Roadmap", date: "Feb 22 · 3:00 PM", score: 82 },
    { student: "Rohan M.", topic: "ML Interview Prep", date: "Feb 23 · 11:00 AM", score: 74 },
    { student: "Sneha T.", topic: "Python for DS", date: "Feb 25 · 4:30 PM", score: 91 },
  ];

  const recentFeedback = [
    { student: "Anjali K.", rating: 5, comment: "Arjun was incredibly helpful! Clear roadmap and great resources.", date: "Feb 18" },
    { student: "Rohan M.", rating: 5, comment: "Best mentor I've had. Explained complex concepts simply.", date: "Feb 15" },
    { student: "Deepa S.", rating: 4, comment: "Great session overall, would love more time on portfolio tips.", date: "Feb 10" },
  ];

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="Mentor Dashboard" subtitle="Welcome back, Arjun! You have 4 pending session requests." />
        <div className="page">

          <div className="stat-grid mb">
            <StatCard label="Total Sessions" value="124" sub="This year" cls="blue" />
            <StatCard label="Avg Rating" value="4.9★" sub="87 reviews" cls="yellow" />
            <StatCard label="Students Helped" value="87" sub="Unique students" cls="green" />
            <StatCard label="Pending Requests" value="4" sub="Needs your response" cls="purple" />
          </div>

          <div className="grid-2 mb">
            {/* Upcoming Sessions */}
            <div className="card">
              <div className="section-head">
                <div className="section-title">Upcoming Sessions</div>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate("/mentor/sessions")}>All Sessions</button>
              </div>
              {upcomingSessions.map((s, i) => (
                <div key={i} style={{ padding: "14px 0", borderBottom: i < upcomingSessions.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>{s.student}</span>
                    <span className="badge badge-blue">Quiz: {s.score}/100</span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 10 }}>{s.topic} · {s.date}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-primary btn-sm">Join Video</button>
                    <button className="btn btn-success btn-sm" onClick={() => navigate("/mentor/student-results")}>View Results</button>
                    <button className="btn btn-ghost btn-sm">Mark Complete</button>
                  </div>
                </div>
              ))}
            </div>

            {/* Performance */}
            <div className="card">
              <div className="section-head"><div className="section-title">Performance Summary</div></div>
              {[
                { label: "Session Completion Rate", val: 96, cls: "green" },
                { label: "Student Satisfaction", val: 98, cls: "blue" },
                { label: "Response Time Score", val: 88, cls: "purple" },
                { label: "Repeat Bookings", val: 72, cls: "yellow" },
              ].map(h => (
                <div key={h.label} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: "0.8rem" }}>
                    <span style={{ color: "var(--muted)" }}>{h.label}</span>
                    <span style={{ fontWeight: 600 }}>{h.val}%</span>
                  </div>
                  <div className="progress-bar progress-h6"><div className={`progress-fill ${h.cls}`} style={{ width: `${h.val}%` }} /></div>
                </div>
              ))}
              {/* AI suggestion */}
              <div style={{ marginTop: 14, padding: 12, background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.15)", borderRadius: 10 }}>
                <div style={{ fontSize: "0.72rem", color: "var(--accent)", fontWeight: 600, marginBottom: 4 }}>🤖 AI Insight</div>
                <div style={{ fontSize: "0.8rem" }}>Tue & Thu 3–6 PM see 70% of your bookings. Keep these slots open for maximum impact!</div>
              </div>
            </div>
          </div>

          {/* Recent Feedback */}
          <div className="card">
            <div className="section-head">
              <div className="section-title">Recent Student Feedback</div>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate("/mentor/ratings")}>View All Ratings</button>
            </div>
            <div className="grid-3">
              {recentFeedback.map((r, i) => (
                <div key={i} className="card-sm">
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{r.student}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span className="stars">{"★".repeat(r.rating)}</span>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{r.date}</span>
                    </div>
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text2)", lineHeight: 1.5 }}>"{r.comment}"</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}