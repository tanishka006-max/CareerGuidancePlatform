// src/Mentor/StudentResults.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const students = [
  { id: 1, name: "Anjali K.", email: "anjali@email.com", quizScore: 82, roadmap: "Data Scientist", progress: 64, date: "Feb 22", strengths: ["Analytical", "Detail-oriented"], weaknesses: ["Networking", "Communication"] },
  { id: 2, name: "Rohan M.", email: "rohan@email.com", quizScore: 74, roadmap: "ML Engineer", progress: 40, date: "Feb 23", strengths: ["Technical", "Problem-solving"], weaknesses: ["Leadership", "Business acumen"] },
  { id: 3, name: "Deepa S.", email: "deepa@email.com", quizScore: 91, roadmap: "Data Scientist", progress: 78, date: "Feb 24", strengths: ["Statistics", "Python"], weaknesses: ["Deep Learning", "Cloud"] },
];

export default function StudentResults() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="Student Results" subtitle="View assessment scores before sessions." />
        <div className="page">
          <div className="grid-2">
            <div className="card">
              <div className="section-head"><div className="section-title">Upcoming Session Students</div></div>
              {students.map((s, i) => (
                <div key={s.id} onClick={() => setSelected(s)} style={{ padding: "14px 0", borderBottom: i < students.length - 1 ? "1px solid var(--border)" : "none", cursor: "pointer" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="avatar-circle avatar-sm" style={{ background: "rgba(0,212,255,0.15)", color: "var(--accent)" }}>{s.name.split(" ").map(n => n[0]).join("")}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div style={{ fontSize: "0.73rem", color: "var(--muted)" }}>Session: {s.date}</div>
                      </div>
                    </div>
                    <span className={`badge ${s.quizScore >= 80 ? "badge-green" : "badge-yellow"}`}>Quiz: {s.quizScore}/100</span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>Roadmap: {s.roadmap} · Progress: {s.progress}%</div>
                </div>
              ))}
            </div>

            {selected ? (
              <div className="card">
                <div className="section-head">
                  <div className="section-title">{selected.name}'s Profile</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>✕</button>
                </div>
                <div style={{ marginBottom: 16 }}>
                  <div className="avatar-circle avatar-lg mb-sm" style={{ background: "rgba(0,212,255,0.15)", color: "var(--accent)" }}>{selected.name.split(" ").map(n => n[0]).join("")}</div>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{selected.name}</div>
                  <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>{selected.email}</div>
                </div>
                {[["Quiz Score", `${selected.quizScore}/100`], ["Career Roadmap", selected.roadmap], ["Session Date", selected.date]].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: "0.83rem" }}>
                    <span style={{ color: "var(--muted)" }}>{k}</span><span style={{ fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
                <div style={{ marginTop: 16 }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: 8 }}>Roadmap Progress</div>
                  <div className="progress-bar progress-h8 mb-sm"><div className="progress-fill blue" style={{ width: `${selected.progress}%` }} /></div>
                  <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{selected.progress}% complete</div>
                </div>
                <div style={{ marginTop: 16 }}>
                  <div style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: 8 }}>Strengths</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>{selected.strengths.map(s => <span key={s} className="badge badge-green">{s}</span>)}</div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 600, marginBottom: 8 }}>Areas to Work On</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{selected.weaknesses.map(w => <span key={w} className="badge badge-yellow">{w}</span>)}</div>
                </div>
              </div>
            ) : (
              <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", textAlign: "center" }}>
                <div>
                  <div style={{ fontSize: "2rem", marginBottom: 12 }}>👆</div>
                  <div>Select a student to view their full assessment profile</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}