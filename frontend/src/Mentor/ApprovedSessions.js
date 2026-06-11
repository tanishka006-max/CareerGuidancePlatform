// src/Mentor/ApprovedSessions.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const sessions = [
  { id: 1, student: "Anjali K.", topic: "Data Science Roadmap", date: "Feb 22, 2026", time: "3:00 PM", score: 82, status: "upcoming" },
  { id: 2, student: "Rohan M.", topic: "ML Interview Prep", date: "Feb 23, 2026", time: "11:00 AM", score: 74, status: "upcoming" },
  { id: 3, student: "Sneha T.", topic: "Python for DS", date: "Feb 18, 2026", time: "4:30 PM", score: 91, status: "completed" },
  { id: 4, student: "Vikas P.", topic: "Resume Review", date: "Feb 15, 2026", time: "2:00 PM", score: 66, status: "completed" },
];

export default function ApprovedSessions() {
  const [list, setList] = useState(sessions);
  const markComplete = (id) => setList(s => s.map(x => x.id === id ? { ...x, status: "completed" } : x));

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="Approved Sessions" subtitle="Manage your confirmed and completed sessions." />
        <div className="page">
          {["upcoming", "completed"].map(grp => {
            const grouped = list.filter(s => s.status === grp);
            if (!grouped.length) return null;
            return (
              <div key={grp} className="card mb">
                <div className="section-head">
                  <div className="section-title" style={{ textTransform: "capitalize" }}>{grp} Sessions</div>
                  <span className={`badge ${grp === "upcoming" ? "badge-blue" : "badge-green"}`}>{grouped.length}</span>
                </div>
                {grouped.map((s, i) => (
                  <div key={s.id} style={{ padding: "14px 0", borderBottom: i < grouped.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontWeight: 600 }}>{s.student} — {s.topic}</span>
                      <span className="badge badge-purple">Quiz: {s.score}/100</span>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 10 }}>{s.date} · {s.time}</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {s.status === "upcoming" && <>
                        <button className="btn btn-primary btn-sm">Join Video Call</button>
                        <button className="btn btn-success btn-sm" onClick={() => markComplete(s.id)}>Mark Complete ✓</button>
                      </>}
                      {s.status === "completed" && <span className="badge badge-green">✓ Completed — Feedback loop triggered</span>}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}