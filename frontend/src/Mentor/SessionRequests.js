// src/Mentor/SessionRequests.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const initial = [
  { id: 1, student: "Anjali K.", topic: "Data Science Career Path", date: "Feb 22, 2026", time: "3:00 PM", score: 82, status: "pending" },
  { id: 2, student: "Rohan M.", topic: "ML Interview Preparation", date: "Feb 23, 2026", time: "11:00 AM", score: 74, status: "pending" },
  { id: 3, student: "Deepa S.", topic: "Python Project Review", date: "Feb 24, 2026", time: "5:00 PM", score: 91, status: "pending" },
  { id: 4, student: "Vikas P.", topic: "Resume Review for DS Jobs", date: "Feb 26, 2026", time: "2:00 PM", score: 66, status: "pending" },
];

export default function SessionRequests() {
  const [requests, setRequests] = useState(initial);
  const update = (id, status) => setRequests(r => r.map(x => x.id === id ? { ...x, status } : x));
  const pending = requests.filter(r => r.status === "pending");
  const reviewed = requests.filter(r => r.status !== "pending");

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="Session Requests" subtitle={`${pending.length} pending requests need your response.`} />
        <div className="page">
          {pending.length > 0 && (
            <div className="card mb">
              <div className="section-head"><div className="section-title">Pending Requests</div><span className="badge badge-yellow">{pending.length}</span></div>
              {pending.map((r, i) => (
                <div key={r.id} style={{ padding: "16px 0", borderBottom: i < pending.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <div>
                      <span style={{ fontWeight: 700 }}>{r.student}</span>
                      <span style={{ color: "var(--muted)", fontSize: "0.8rem", marginLeft: 8 }}>Quiz Score: </span>
                      <span className="badge badge-blue" style={{ marginLeft: 2 }}>{r.score}/100</span>
                    </div>
                    <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>{r.date} · {r.time}</span>
                  </div>
                  <div style={{ color: "var(--text2)", fontSize: "0.83rem", marginBottom: 12 }}>Topic: {r.topic}</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-success btn-sm" onClick={() => update(r.id, "accepted")}>✓ Accept</button>
                    <button className="btn btn-danger btn-sm" onClick={() => update(r.id, "declined")}>✕ Decline</button>
                    <button className="btn btn-ghost btn-sm">View Student Profile</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {reviewed.length > 0 && (
            <div className="card">
              <div className="section-head"><div className="section-title">Reviewed</div></div>
              {reviewed.map((r, i) => (
                <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: i < reviewed.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div>
                    <span style={{ fontWeight: 500 }}>{r.student}</span>
                    <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{r.topic} · {r.date}</div>
                  </div>
                  <span className={`badge ${r.status === "accepted" ? "badge-green" : "badge-red"}`}>{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}