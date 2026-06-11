// src/student/BookSession.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";
import { useNavigate, useParams } from "react-router-dom";
import { MENTORS } from "./MentorList";

const API_BASE = "/api";

const slots = ["9:00 AM", "10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];
const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() + i + 1);
  return {
    label: d.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" }),
    value: d.toISOString().split("T")[0],
  };
});

export default function BookSession() {
  const navigate     = useNavigate();
  const { mentorId } = useParams();
  const mentor       = MENTORS.find(m => m.id === parseInt(mentorId)) || MENTORS[0];
  const user         = JSON.parse(localStorage.getItem("user") || "{}");
  const token        = localStorage.getItem("token");
  const storageKey   = `myBookings:${user.id || user._id || user.email || "anon"}`;

  const [day,     setDay]     = useState("");
  const [slot,    setSlot]    = useState("");
  const [topic,   setTopic]   = useState("");
  const [booked,  setBooked]  = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleConfirm = async () => {
    if (!day || !slot) return;
    setLoading(true);
    setError("");

    const bookingData = {
      mentorId:       mentor.id,
      mentorName:     mentor.name,
      mentorRole:     mentor.role,
      mentorInitials: mentor.initials,
      mentorColor:    mentor.color,
      date:           day,
      time:           slot,
      topic:          topic || "General Guidance",
      price:          mentor.price,
      status:         "confirmed",
      bookedAt:       new Date().toISOString(),
      studentName:    user.name || "Student",
    };

    // ── Save to MongoDB ──────────────────────────────────────
    let savedToDb = false;
    if (token) {
      try {
        const res  = await fetch(`${API_BASE}/student/bookings`, {
          method:  "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body:    JSON.stringify(bookingData),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          savedToDb = true;
          bookingData.id  = data.booking._id;
          bookingData._id = data.booking._id;
          console.log("✅ Booking saved to MongoDB:", data.booking._id);
        } else {
          console.warn("Backend booking failed:", data.message);
        }
      } catch (err) {
        console.warn("Backend unreachable, saving locally only:", err.message);
      }
    }

    // ── Always save to localStorage too ─────────────────────
    // Only use localStorage as an offline fallback to avoid cross-account leakage.
    if (!savedToDb) {
      if (!bookingData.id) bookingData.id = Date.now();
      const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
      existing.unshift(bookingData);
      localStorage.setItem(storageKey, JSON.stringify(existing));
    }

    // ── Add notification ─────────────────────────────────────
    const notifs = JSON.parse(localStorage.getItem("notifications") || "[]");
    notifs.unshift({
      id:   Date.now(),
      type: "booking",
      msg:  `Booking confirmed with ${mentor.name} on ${day} at ${slot}.${savedToDb ? " ✅ Saved to database." : ""}`,
      time: "Just now",
      read: false,
      path: "/student/bookings",
    });
    localStorage.setItem("notifications", JSON.stringify(notifs));

    setLoading(false);
    setBooked(true);
  };

  // ── Confirmation Screen ──────────────────────────────────────
  if (booked) return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="Booking Confirmed!" />
        <div className="page" style={{ display: "flex", justifyContent: "center" }}>
          <div className="card" style={{ maxWidth: 480, textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>✅</div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: "1.3rem", fontWeight: 800, marginBottom: 8 }}>Session Booked!</div>
            <div style={{ color: "var(--text2)", marginBottom: 24 }}>
              Your session with <strong>{mentor.name}</strong> is confirmed and saved to the database.
            </div>
            <div className="card-sm mb" style={{ textAlign: "left" }}>
              {[["Mentor", mentor.name], ["Role", mentor.role], ["Date", day], ["Time", slot], ["Topic", topic || "General Guidance"], ["Price", mentor.price], ["Status", "✅ Confirmed"]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: "0.83rem" }}>
                  <span style={{ color: "var(--muted)" }}>{k}</span>
                  <span style={{ fontWeight: 500, color: k === "Status" ? "var(--accent3)" : "var(--text)" }}>{v}</span>
                </div>
              ))}
            </div>
            <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => navigate("/student/bookings")}>
              View My Bookings →
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ── Booking Form ─────────────────────────────────────────────
  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="Book a Session" subtitle="Schedule a 1-on-1 video consultation." />
        <div className="page">
          {error && <div className="alert alert-danger mb">{error}</div>}
          <div className="grid-2">
            <div>
              <div className="card mb">
                <div className="section-head"><div className="section-title">Mentor</div></div>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <div className="avatar-circle avatar-lg" style={{ background: `${mentor.color}20`, color: mentor.color }}>{mentor.initials}</div>
                  <div>
                    <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "1.05rem" }}>{mentor.name}</div>
                    <div style={{ color: "var(--muted)", fontSize: "0.8rem", marginBottom: 6 }}>{mentor.role}</div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span className="stars">{"★".repeat(Math.floor(mentor.rating))}</span>
                      <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>{mentor.rating}</span>
                      <span style={{ fontWeight: 700, color: "var(--accent3)" }}>{mentor.price}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card mb">
                <div className="section-head"><div className="section-title">Select Date</div></div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {days.map(d => (
                    <div key={d.value} onClick={() => setDay(d.label)}
                      style={{ padding: "10px 14px", border: `2px solid ${day === d.label ? "var(--accent)" : "var(--border)"}`, borderRadius: 10, cursor: "pointer", background: day === d.label ? "rgba(0,212,255,0.08)" : "transparent", color: day === d.label ? "var(--accent)" : "var(--text)", fontWeight: day === d.label ? 600 : 400, fontSize: "0.85rem" }}>
                      {d.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="card mb">
                <div className="section-head"><div className="section-title">Select Time Slot</div></div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {slots.map(s => (
                    <div key={s} onClick={() => setSlot(s)}
                      style={{ padding: "10px", border: `2px solid ${slot === s ? "var(--accent)" : "var(--border)"}`, borderRadius: 10, cursor: "pointer", textAlign: "center", background: slot === s ? "rgba(0,212,255,0.08)" : "transparent", color: slot === s ? "var(--accent)" : "var(--text)", fontWeight: slot === s ? 600 : 400, fontSize: "0.85rem" }}>
                      {s}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card mb">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Session Topic (optional)</label>
                  <textarea className="form-textarea" placeholder="What would you like to discuss?" value={topic} onChange={e => setTopic(e.target.value)} rows={3} />
                </div>
              </div>

              <div className="card">
                <div className="section-head"><div className="section-title">📋 Booking Summary</div></div>
                {[["Mentor", mentor.name], ["Date", day || "— Not selected"], ["Time", slot || "— Not selected"], ["Topic", topic || "General Guidance"], ["Price", mentor.price]].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: "0.83rem" }}>
                    <span style={{ color: "var(--muted)" }}>{k}</span>
                    <span style={{ fontWeight: 500, color: (!day && k === "Date") || (!slot && k === "Time") ? "var(--danger)" : "var(--text)" }}>{v}</span>
                  </div>
                ))}
                <button className="btn btn-primary" disabled={!day || !slot || loading}
                  style={{ width: "100%", justifyContent: "center", marginTop: 16 }}
                  onClick={handleConfirm}>
                  {loading ? "Saving booking..." : "Confirm Booking →"}
                </button>
                {(!day || !slot) && (
                  <div style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--muted)", marginTop: 8 }}>
                    Please select a date and time to continue
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}