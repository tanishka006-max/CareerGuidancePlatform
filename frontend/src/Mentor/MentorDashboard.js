// src/Mentor/MentorDashboard.js
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar, Topbar, StatCard } from "../components/Sidebar";

const API_BASE = "http://localhost:5000/api";

export default function MentorDashboard() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const token    = localStorage.getItem("token");
  const [profile, setProfile] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const res  = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setProfile(data.user);
    } catch (err) {
      console.warn("Could not fetch mentor profile:", err.message);
    }
  }, [token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const mentorName    = profile?.name          || user.name       || "Mentor";
  const mentorExp     = profile?.expertise     || user.expertise  || "Your Expertise";
  const totalSessions = profile?.totalSessions || 0;
  const avgRating     = profile?.averageRating || 0;
  const totalReviews  = profile?.totalReviews  || 0;
  const experience    = profile?.experience    || user.experience || "—";

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="Mentor Dashboard" subtitle={`Welcome back, ${mentorName}! Here's your overview.`} />
        <div className="page">

          <div className="card mb" style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <div className="avatar-circle avatar-lg" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa", flexShrink: 0 }}>
              {mentorName.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "var(--font-head)", fontSize: "1.15rem", fontWeight: 700 }}>{mentorName}</div>
              <div style={{ color: "var(--muted)", fontSize: "0.82rem", marginTop: 2 }}>{mentorExp}</div>
              <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
                <span className="badge badge-purple">💼 {experience}</span>
                <span className="badge badge-blue">📧 {profile?.email || user.email || "—"}</span>
                {profile?.linkedinUrl && (
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="badge badge-green" style={{ textDecoration: "none" }}>🔗 LinkedIn</a>
                )}
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/mentor/availability")}>Update Availability</button>
          </div>

          <div className="stat-grid mb">
            <StatCard label="Total Sessions"  value={totalSessions || "0"}                            sub="All time"          cls="blue"   />
            <StatCard label="Avg Rating"      value={avgRating ? `${avgRating}★` : "No ratings yet"} sub={`${totalReviews} reviews`} cls="yellow" />
            <StatCard label="Students Helped" value={profile?.totalSessions || "0"}                   sub="Unique students"   cls="green"  />
            <StatCard label="Experience"      value={experience}                                       sub="Years in field"    cls="purple" />
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="section-head mb"><div className="section-title">Quick Actions</div></div>
              {[
                { label: "Session Requests",    path: "/mentor/requests",     note: "View pending",      color: "var(--warn)"    },
                { label: "Approved Sessions",   path: "/mentor/sessions",     note: "Upcoming sessions", color: "var(--accent)"  },
                { label: "Update Availability", path: "/mentor/availability", note: "Set your schedule", color: "var(--accent3)" },
                { label: "My Ratings",          path: "/mentor/ratings",      note: "View feedback",     color: "#a78bfa"        },
                { label: "Resource Upload",     path: "/mentor/resources",    note: "Share materials",   color: "var(--accent2)" },
                { label: "AI Assistant",        path: "/mentor/ai-assistant", note: "Get AI help",       color: "var(--accent)"  },
              ].map(({ label, path, note, color }) => (
                <div key={label} onClick={() => navigate(path)} className="card-sm card-hover"
                  style={{ cursor: "pointer", marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center", borderLeft: `3px solid ${color}` }}>
                  <span style={{ fontWeight: 500, fontSize: "0.85rem" }}>{label}</span>
                  <span style={{ color, fontSize: "0.75rem" }}>{note} →</span>
                </div>
              ))}
            </div>

            <div>
              <div className="card mb">
                <div className="section-head mb"><div className="section-title">Your Profile</div></div>
                {[
                  ["Name",           mentorName],
                  ["Email",          profile?.email || user.email || "—"],
                  ["Expertise",      mentorExp],
                  ["Experience",     experience],
                  ["Certifications", profile?.certifications || "—"],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--border)", fontSize: "0.82rem" }}>
                    <span style={{ color: "var(--muted)" }}>{k}</span>
                    <span style={{ fontWeight: 500, maxWidth: "60%", textAlign: "right" }}>{v || "—"}</span>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="section-head mb"><div className="section-title">Performance</div></div>
                {[
                  { label: "Profile Complete", val: getProfileCompletion(profile || user), cls: "blue"   },
                  { label: "Satisfaction",     val: avgRating ? Math.round(avgRating * 20) : 0,          cls: "green"  },
                  { label: "Sessions Done",    val: Math.min(totalSessions * 2, 100),                    cls: "purple" },
                ].map(h => (
                  <div key={h.label} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: 6 }}>
                      <span style={{ color: "var(--muted)" }}>{h.label}</span>
                      <span style={{ fontWeight: 700 }}>{h.val}%</span>
                    </div>
                    <div className="progress-bar progress-h6">
                      <div className={`progress-fill ${h.cls}`} style={{ width: `${h.val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getProfileCompletion(user) {
  if (!user) return 0;
  const fields = ["name", "email", "expertise", "experience", "linkedinUrl", "certifications", "bio"];
  const filled = fields.filter(f => user[f] && user[f] !== "").length;
  return Math.round((filled / fields.length) * 100);
}