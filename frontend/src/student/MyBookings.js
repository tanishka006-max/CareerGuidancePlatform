// src/student/MyBookings.js
import React, { useState, useEffect, useCallback } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";
import { useNavigate } from "react-router-dom";

const API_BASE = "/api";

export default function MyBookings() {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const storageKey = `myBookings:${user.id || user._id || user.email || "anon"}`;
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("all");

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    if (token) {
      try {
        const res  = await fetch(`${API_BASE}/student/bookings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.success) {
          const normalized = (data.bookings || []).map(b => ({
            ...b,
            id:             b._id,
            mentorInitials: (b.mentorName || "M").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2),
            mentorColor:    b.mentorColor || "#00d4ff",
          }));
          setBookings(normalized);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Backend unreachable, using localStorage:", err.message);
      }
    }
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    setBookings(saved);
    setLoading(false);
  }, [token, storageKey]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const cancelBooking = async (id) => {
    if (token) {
      try {
        await fetch(`${API_BASE}/student/bookings/${id}/cancel`, {
          method: "PUT", headers: { Authorization: `Bearer ${token}` },
        });
      } catch (err) { console.warn(err.message); }
    }
    const update = b => (b.id === id || b._id === id) ? { ...b, status: "cancelled" } : b;
    setBookings(prev => prev.map(update));
    localStorage.setItem(storageKey, JSON.stringify(
      JSON.parse(localStorage.getItem(storageKey) || "[]").map(update)
    ));
  };

  const statusColor = s => ({ confirmed: "badge-green", pending: "badge-yellow", cancelled: "badge-red", approved: "badge-blue" }[s] || "badge-blue");
  const filtered = filter === "all" ? bookings : bookings.filter(b => b.status === filter);
  const counts   = { all: bookings.length, confirmed: bookings.filter(b => b.status === "confirmed").length, pending: bookings.filter(b => b.status === "pending").length, cancelled: bookings.filter(b => b.status === "cancelled").length };

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="My Bookings" subtitle="View and manage all your booked sessions." />
        <div className="page">

          <div className="stat-grid mb">
            {[["Total", counts.all, "blue"], ["Confirmed", counts.confirmed, "green"], ["Pending", counts.pending, "yellow"], ["Cancelled", counts.cancelled, "purple"]].map(([l, v, c]) => (
              <div key={l} className={`stat-card ${c}`}><div className="stat-label">{l}</div><div className={`stat-value ${c}`}>{v}</div></div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {["all", "confirmed", "pending", "cancelled"].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"}`} style={{ textTransform: "capitalize" }}>
                {f} ({counts[f] ?? 0})
              </button>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={fetchBookings} style={{ marginLeft: "auto" }}>↻ Refresh</button>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: 48, color: "var(--muted)" }}>Loading bookings...</div>
          ) : filtered.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
              <div style={{ fontSize: "3rem", marginBottom: 12 }}>📭</div>
              <div style={{ fontFamily: "var(--font-head)", fontSize: "1.1rem", fontWeight: 700, marginBottom: 8 }}>No bookings yet</div>
              <div style={{ color: "var(--muted)", marginBottom: 20 }}>Book a session with a mentor to get started.</div>
              <button className="btn btn-primary" onClick={() => navigate("/student/mentors")}>Find a Mentor →</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {filtered.map((b) => (
                <div key={b.id || b._id} className="card" style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <div className="avatar-circle avatar-md" style={{ background: `${b.mentorColor || "#00d4ff"}20`, color: b.mentorColor || "#00d4ff", flexShrink: 0 }}>
                    {b.mentorInitials || (b.mentorName || "M").split(" ").map(w => w[0]).join("").slice(0, 2)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{b.topic || "General Guidance"}</div>
                        <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: 2 }}>with {b.mentorName} · {b.mentorRole}</div>
                      </div>
                      <span className={`badge ${statusColor(b.status)}`}>{b.status}</span>
                    </div>
                    <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--text2)" }}>📅 {b.date}</span>
                      <span style={{ fontSize: "0.8rem", color: "var(--text2)" }}>🕐 {b.time}</span>
                      {b.price && <span style={{ fontSize: "0.8rem", color: "var(--accent3)", fontWeight: 600 }}>{b.price}</span>}
                    </div>
                    <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                      {b.status === "confirmed" && <button className="btn btn-primary btn-sm">📹 Join Video Call</button>}
                      {b.status !== "cancelled" && <button className="btn btn-danger btn-sm" onClick={() => cancelBooking(b.id || b._id)}>Cancel</button>}
                      <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/student/rate/${b.id || b._id}`)}>⭐ Leave Review</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}