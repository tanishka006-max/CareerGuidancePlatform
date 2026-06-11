// src/student/GiveRating.js
import React, { useEffect, useState, useCallback } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE = "http://localhost:5000/api";
const ALL_TAGS = ["Clear explanations", "Very knowledgeable", "Patient mentor", "Good resources", "Actionable advice", "Inspiring"];

export default function GiveRating() {
  const navigate   = useNavigate();
  const { sessionId } = useParams();
  const token      = localStorage.getItem("token");

  const [booking,   setBooking]   = useState(null);
  const [rating,    setRating]    = useState(0);
  const [hover,     setHover]     = useState(0);
  const [review,    setReview]    = useState("");
  const [tags,      setTags]      = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");

  const loadBooking = useCallback(async () => {
    // Try MongoDB first
    if (token && sessionId) {
      try {
        const res  = await fetch(`${API_BASE}/student/bookings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok && data.success) {
          const found = data.bookings.find(b => b._id === sessionId || b._id?.toString() === sessionId);
          if (found) { setBooking(found); return; }
        }
      } catch (err) {}
    }
    // Fallback to localStorage
    const user   = JSON.parse(localStorage.getItem("user") || "{}");
    const userId = user.id || user._id || "";
    const local  = JSON.parse(localStorage.getItem(`myBookings_${userId}`) || "[]");
    const found  = local.find(b => b.id === sessionId || b._id === sessionId);
    if (found) setBooking(found);
  }, [token, sessionId]);

  useEffect(() => { loadBooking(); }, [loadBooking]);

  const toggleTag = (t) => setTags(ts => ts.includes(t) ? ts.filter(x => x !== t) : [...ts, t]);

  const submit = async () => {
    if (rating === 0 || loading) return;
    setLoading(true);
    setError("");

    try {
      const res  = await fetch(`${API_BASE}/student/ratings`, {
        method:  "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({
          bookingId:  sessionId,
          mentorName: booking?.mentorName || "Mentor",
          mentorId:   booking?.mentorId   || 0,
          rating,
          review,
          tags,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitted(true);
      } else {
        // Save to localStorage if backend fails
        const user   = JSON.parse(localStorage.getItem("user") || "{}");
        const userId = user.id || user._id || "";
        const key    = `myRatings_${userId}`;
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        existing.unshift({ bookingId: sessionId, mentorName: booking?.mentorName, rating, review, tags, createdAt: new Date().toISOString() });
        localStorage.setItem(key, JSON.stringify(existing));
        setSubmitted(true);
      }
    } catch (err) {
      setError("Could not connect to server. Rating saved locally.");
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="Review Submitted" />
        <div className="page" style={{ display: "flex", justifyContent: "center" }}>
          <div className="card" style={{ maxWidth: 420, textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>🙏</div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: "1.2rem", fontWeight: 800, marginBottom: 8 }}>Thank you for your feedback!</div>
            <div style={{ color: "var(--text2)", marginBottom: 8 }}>Your {rating}★ review has been submitted.</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 4, marginBottom: 24 }}>
              {[1,2,3,4,5].map(s => <span key={s} style={{ fontSize: "1.5rem", color: s <= rating ? "var(--warn)" : "var(--border)" }}>★</span>)}
            </div>
            <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={() => navigate("/student/bookings")}>
              Back to Bookings
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const initials = (booking?.mentorName || "M").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title={`Rate Session with ${booking?.mentorName || "Mentor"}`} subtitle="Share your experience to help other students." />
        <div className="page" style={{ display: "flex", justifyContent: "center" }}>
          <div className="card" style={{ maxWidth: 520, width: "100%" }}>

            {error && <div className="alert alert-danger mb">⚠️ {error}</div>}

            {/* Mentor info */}
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div className="avatar-circle avatar-lg" style={{ background: "rgba(0,212,255,0.15)", color: "var(--accent)", margin: "0 auto 12px" }}>
                {initials}
              </div>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "1.05rem" }}>
                {booking?.mentorName || "Mentor"}
              </div>
              <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                {booking?.topic || "Session"} · {booking?.date || ""} at {booking?.time || ""}
              </div>
            </div>

            {/* Star rating */}
            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div className="form-label" style={{ marginBottom: 12 }}>How was your session?</div>
              <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
                {[1,2,3,4,5].map(s => (
                  <div key={s}
                    onMouseEnter={() => setHover(s)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(s)}
                    style={{ fontSize: "2.5rem", cursor: "pointer", color: s <= (hover || rating) ? "var(--warn)" : "var(--border)", transition: "color 0.15s" }}>
                    ★
                  </div>
                ))}
              </div>
              {rating > 0 && (
                <div style={{ fontSize: "0.85rem", color: "var(--text2)", marginTop: 8, fontWeight: 600 }}>
                  {["", "Poor 😕", "Below Average 😐", "Average 🙂", "Good 😊", "Excellent! 🌟"][rating]}
                </div>
              )}
            </div>

            {/* Tags */}
            <div className="form-group">
              <div className="form-label">What stood out? (optional)</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                {ALL_TAGS.map(t => (
                  <div key={t} onClick={() => toggleTag(t)}
                    style={{ padding: "6px 14px", borderRadius: 99, border: `1.5px solid ${tags.includes(t) ? "var(--accent)" : "var(--border)"}`, cursor: "pointer", fontSize: "0.78rem", background: tags.includes(t) ? "rgba(0,212,255,0.1)" : "transparent", color: tags.includes(t) ? "var(--accent)" : "var(--text2)", transition: "all 0.15s" }}>
                    {t}
                  </div>
                ))}
              </div>
            </div>

            {/* Written review */}
            <div className="form-group">
              <label className="form-label">Written Review (optional)</label>
              <textarea className="form-textarea" rows={4}
                placeholder="Share what you found helpful, what could be improved..."
                value={review} onChange={e => setReview(e.target.value)} />
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => navigate("/student/bookings")}>
                Cancel
              </button>
              <button className="btn btn-primary" disabled={rating === 0 || loading}
                style={{ flex: 2, justifyContent: "center" }} onClick={submit}>
                {loading ? "Submitting..." : "Submit Review ⭐"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}