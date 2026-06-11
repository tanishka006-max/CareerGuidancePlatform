// src/pages/StudentDashboard.js
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar, Topbar, StatCard } from "../components/Sidebar";

const API_BASE = "http://localhost:5000/api";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const user   = JSON.parse(localStorage.getItem("user") || "{}");
  const token  = localStorage.getItem("token");
  const userId = user.id || user._id || "";

  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);

  const quizRes  = JSON.parse(localStorage.getItem("quizResults")   || "[]");
  const notifs   = JSON.parse(localStorage.getItem("notifications") || "[]").filter(x => !x.read).slice(0, 3);
  const quizTaken = localStorage.getItem("quizCompleted") === "true";
  const topMatch  = quizRes[0]?.career || user.interests || "Data Science";

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    if (token) {
      try {
        const res  = await fetch(`${API_BASE}/student/bookings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.success) { setBookings(data.bookings); setLoading(false); return; }
      } catch (err) {}
    }
    const local = JSON.parse(localStorage.getItem(`myBookings_${userId}`) || "[]");
    setBookings(local);
    setLoading(false);
  }, [token, userId]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const upcoming = bookings.filter(b => b.status === "confirmed").slice(0, 2);

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="Student Dashboard" subtitle={`Welcome back, ${user.name || "Student"}! Continue your career journey.`} />
        <div className="page">

          <div className="stat-grid mb">
            <StatCard label="Quiz Top Match"    value={quizTaken ? `${quizRes[0]?.match || 0}%` : "Not taken"} sub={quizTaken ? topMatch : "Take the quiz"} cls="blue" />
            <StatCard label="Sessions Booked"   value={bookings.length}  sub={`${upcoming.length} upcoming`}          cls="purple" />
            <StatCard label="Notifications"     value={notifs.length}    sub="Unread"                                   cls="green"  />
            <StatCard label="Career Interest"   value={topMatch.split(" ")[0]} sub={user.education || "Keep learning"}  cls="yellow" />
          </div>

          <div className="grid-2 mb">
            {/* Career Matches */}
            <div className="card">
              <div className="section-head">
                <div className="section-title">Career Matches</div>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate("/student/quiz")}>{quizTaken ? "Retake Quiz" : "Take Quiz"}</button>
              </div>
              {quizTaken && quizRes.length > 0 ? quizRes.slice(0, 3).map((r, i) => (
                <div key={i} style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{r.career}</span>
                    <span style={{ color: "var(--accent3)", fontSize: "0.82rem", fontWeight: 700 }}>{r.match}%</span>
                  </div>
                  <div className="progress-bar progress-h6"><div className="progress-fill blue" style={{ width: `${r.match}%` }} /></div>
                </div>
              )) : (
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                  <div style={{ fontSize: "2rem", marginBottom: 8 }}>🎯</div>
                  <div style={{ color: "var(--muted)", fontSize: "0.85rem", marginBottom: 12 }}>Take the career quiz to get personalized matches</div>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate("/student/quiz")}>Start Quiz →</button>
                </div>
              )}
              {quizTaken && <button className="btn btn-primary btn-sm" onClick={() => navigate("/student/roadmap")}>View Full Roadmap →</button>}
            </div>

            {/* Upcoming Sessions */}
            <div className="card">
              <div className="section-head">
                <div className="section-title">Upcoming Sessions</div>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate("/student/bookings")}>All Bookings</button>
              </div>
              {loading ? <div style={{ color: "var(--muted)", padding: "10px 0" }}>Loading...</div>
              : upcoming.length > 0 ? upcoming.map((b, i) => (
                <div key={b._id || i} style={{ padding: "14px 0", borderBottom: i < upcoming.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{b.topic || "General Guidance"}</span>
                    <span className="badge badge-green">{b.status}</span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 10 }}>with {b.mentorName} · {b.date} at {b.time}</div>
                  <button className="btn btn-primary btn-sm">📹 Join Video Call</button>
                </div>
              )) : (
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                  <div style={{ fontSize: "2rem", marginBottom: 8 }}>📅</div>
                  <div style={{ color: "var(--muted)", fontSize: "0.85rem", marginBottom: 12 }}>No upcoming sessions</div>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate("/student/mentors")}>Find a Mentor →</button>
                </div>
              )}
            </div>
          </div>

          <div className="grid-2">
            {/* Tracker Snapshot */}
            <div className="card">
              <div className="section-head">
                <div className="section-title">Career Tracker</div>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate("/student/tracker")}>Full View</button>
              </div>
              {[
                { step: "Python Basics",     status: "done"   },
                { step: "Statistics & Math", status: "done"   },
                { step: "Data Wrangling",    status: "active" },
                { step: "Machine Learning",  status: "todo"   },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: i < 3 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, background: s.status === "done" ? "var(--accent3)" : s.status === "active" ? "var(--accent)" : "var(--surface2)", border: s.status === "todo" ? "2px dashed var(--border)" : "none", color: s.status === "todo" ? "var(--muted)" : "var(--bg)", flexShrink: 0 }}>
                    {s.status === "done" ? "✓" : s.status === "active" ? "→" : "○"}
                  </div>
                  <span style={{ fontSize: "0.85rem", color: s.status === "todo" ? "var(--muted)" : "var(--text)" }}>{s.step}</span>
                  {s.status === "active" && <span className="badge badge-blue" style={{ marginLeft: "auto" }}>In Progress</span>}
                </div>
              ))}
            </div>

            {/* Notifications */}
            <div className="card">
              <div className="section-head">
                <div className="section-title">🔔 Recent Notifications</div>
                {notifs.length > 0 && <span className="badge badge-blue">{notifs.length} new</span>}
              </div>
              {notifs.length > 0 ? notifs.map((n, i) => (
                <div key={i} style={{ padding: "11px 0", borderBottom: i < notifs.length - 1 ? "1px solid var(--border)" : "none", display: "flex", gap: 10 }}>
                  <span style={{ fontSize: "1.1rem" }}>{{ booking:"✅", quiz:"🎯", welcome:"👋", blog:"📰", message:"💬" }[n.type] || "🔔"}</span>
                  <span style={{ fontSize: "0.83rem", lineHeight: 1.5 }}>{n.msg}</span>
                </div>
              )) : (
                <div style={{ color: "var(--muted)", fontSize: "0.85rem", padding: "10px 0" }}>No new notifications</div>
              )}
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => navigate("/student/notifications")}>View All Notifications</button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}