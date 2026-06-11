// src/Mentor/MentorRatings.js
import React, { useEffect, useMemo, useState } from "react";
import { Sidebar, Topbar, StatCard } from "../components/Sidebar";

export default function MentorRatings() {
  const token = localStorage.getItem("token");
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const API_BASE = "/api";

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/mentor/me/ratings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!mounted) return;
        if (res.ok && data.success) {
          const mapped = (data.ratings || []).map(r => ({
            student: r.student?.name || "Student",
            rating: r.rating,
            comment: r.feedback || "",
            date: new Date(r.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
            session: r.mentorName || "Session",
          }));
          setReviews(mapped);
        } else {
          setError(data.message || "Failed to load ratings.");
        }
      } catch (err) {
        setError(err.message || "Network error.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    if (token) load(); else { setLoading(false); setReviews([]); }
    return () => { mounted = false; };
  }, [token]);

  const avg = useMemo(() => {
    if (reviews.length === 0) return "0.0";
    return (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1);
  }, [reviews]);
  const dist = useMemo(
    () => [5, 4, 3, 2, 1].map(s => ({ star: s, count: reviews.filter(r => r.rating === s).length })),
    [reviews]
  );

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="My Ratings" subtitle="Overview of your performance and student feedback." />
        <div className="page">
          {error && <div className="alert alert-danger mb">{error}</div>}
          <div className="stat-grid mb">
            <StatCard label="Average Rating" value={`${avg}★`} sub={`${reviews.length} reviews`} cls="yellow" />
            <StatCard label="5-Star Sessions" value={`${reviews.filter(r => r.rating === 5).length}`} sub="Total" cls="green" />
            <StatCard label="Completion Rate" value="96%" sub="Sessions completed" cls="blue" />
            <StatCard label="Repeat Students" value="34%" sub="Book again" cls="purple" />
          </div>

          <div className="grid-2 mb">
            <div className="card">
              <div className="section-head"><div className="section-title">Rating Distribution</div></div>
              {dist.map(d => (
                <div key={d.star} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <span style={{ color: "var(--warn)", flexShrink: 0 }}>{"★".repeat(d.star)}</span>
                  <div className="progress-bar progress-h8" style={{ flex: 1 }}>
                    <div className="progress-fill yellow" style={{ width: `${reviews.length ? (d.count / reviews.length) * 100 : 0}%` }} />
                  </div>
                  <span style={{ width: 20, textAlign: "right", fontSize: "0.82rem", fontWeight: 600 }}>{d.count}</span>
                </div>
              ))}
            </div>
            <div className="card" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--font-head)", fontSize: "4rem", fontWeight: 800, color: "var(--warn)" }}>{avg}</div>
              <div style={{ fontSize: "1.4rem", color: "var(--warn)", marginBottom: 8 }}>{"★".repeat(Math.round(parseFloat(avg)))}</div>
              <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>Based on {reviews.length} verified reviews</div>
            </div>
          </div>

          <div className="card">
            <div className="section-head"><div className="section-title">Student Reviews</div></div>
            {loading ? (
              <div style={{ textAlign: "center", padding: 28, color: "var(--muted)" }}>Loading reviews...</div>
            ) : reviews.length === 0 ? (
              <div style={{ textAlign: "center", padding: 28, color: "var(--muted)" }}>No reviews yet.</div>
            ) : reviews.map((r, i) => (
              <div key={i} style={{ padding: "14px 0", borderBottom: i < reviews.length - 1 ? "1px solid var(--border)" : "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="avatar-circle avatar-sm" style={{ background: "rgba(0,212,255,0.15)", color: "var(--accent)" }}>{r.student.split(" ").map(n => n[0]).join("")}</div>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{r.student}</span>
                      <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{r.session}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ color: "var(--warn)" }}>{"★".repeat(r.rating)}</span>
                    <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{r.date}</span>
                  </div>
                </div>
                <div style={{ fontSize: "0.82rem", color: "var(--text2)", marginLeft: 44, fontStyle: "italic" }}>"{r.comment}"</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}