// src/admin/MentorApproval.js
import React, { useState, useEffect, useCallback } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const API_BASE = "http://localhost:5000/api";

export default function MentorApproval() {
  const token = localStorage.getItem("token");
  const [mentors,  setMentors]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter,   setFilter]   = useState("all");
  const [error,    setError]    = useState("");

  const fetchMentors = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res  = await fetch(`${API_BASE}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Only show mentors
        setMentors(data.users.filter(u => u.role === "mentor"));
      } else {
        setError(data.message || "Failed to load mentors.");
      }
    } catch (err) {
      setError("Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchMentors(); }, [fetchMentors]);

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}/status`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ status }),
      });
      if (res.ok) {
        setMentors(prev => prev.map(m => m._id === id ? { ...m, status } : m));
        if (selected?._id === id) setSelected(prev => ({ ...prev, status }));
      }
    } catch (err) {
      alert("Failed to update status.");
    }
  };

  const filtered = filter === "all" ? mentors : mentors.filter(m => {
    if (filter === "pending")  return !m.status || m.status === "active";
    if (filter === "approved") return m.status === "active";
    if (filter === "suspended")return m.status === "suspended";
    return true;
  });

  const counts = {
    all:       mentors.length,
    pending:   mentors.filter(m => !m.status || m.status === "active").length,
    approved:  mentors.filter(m => m.status === "active").length,
    suspended: mentors.filter(m => m.status === "suspended").length,
  };

  const initials = (name = "") => name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="Mentor Approval" subtitle="Review and manage mentor applications." />
        <div className="page">

          {/* Stats */}
          <div className="stat-grid mb">
            {[["Total Mentors", counts.all, "blue"], ["Active", counts.approved, "green"], ["Pending Review", counts.pending, "yellow"], ["Suspended", counts.suspended, "purple"]].map(([l, v, c]) => (
              <div key={l} className={`stat-card ${c}`}><div className="stat-label">{l}</div><div className={`stat-value ${c}`}>{v}</div></div>
            ))}
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            {["all", "pending", "approved", "suspended"].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"}`}
                style={{ textTransform: "capitalize" }}>
                {f} ({counts[f] ?? 0})
              </button>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={fetchMentors} style={{ marginLeft: "auto" }}>↻ Refresh</button>
          </div>

          {error && <div className="alert alert-danger mb">⚠️ {error}</div>}

          <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 380px" : "1fr", gap: 16 }}>

            {/* Table */}
            <div className="card">
              {loading ? (
                <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>Loading mentors...</div>
              ) : filtered.length === 0 ? (
                <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
                  No mentors registered yet.
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Mentor</th><th>Email</th><th>Expertise</th><th>Experience</th><th>Status</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {filtered.map(m => (
                        <tr key={m._id} style={{ cursor: "pointer" }} onClick={() => setSelected(m)}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div className="avatar-circle avatar-sm" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa" }}>
                                {initials(m.name)}
                              </div>
                              <span style={{ fontWeight: 600 }}>{m.name}</span>
                            </div>
                          </td>
                          <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{m.email}</td>
                          <td style={{ fontSize: "0.82rem" }}>{m.expertise || "—"}</td>
                          <td style={{ fontSize: "0.82rem" }}>{m.experience || "—"}</td>
                          <td>
                            <span className={`badge ${m.status === "suspended" ? "badge-yellow" : "badge-green"}`}>
                              {m.status || "active"}
                            </span>
                          </td>
                          <td onClick={e => e.stopPropagation()}>
                            <div style={{ display: "flex", gap: 6 }}>
                              {m.status !== "suspended" && (
                                <button className="btn btn-warn btn-sm" onClick={() => updateStatus(m._id, "suspended")}>Suspend</button>
                              )}
                              {m.status === "suspended" && (
                                <button className="btn btn-success btn-sm" onClick={() => updateStatus(m._id, "active")}>Restore</button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Detail Panel */}
            {selected && (
              <div className="card">
                <div className="section-head mb">
                  <div className="section-title">Mentor Details</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>✕</button>
                </div>
                <div style={{ textAlign: "center", marginBottom: 20 }}>
                  <div className="avatar-circle avatar-lg" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa", margin: "0 auto 10px" }}>
                    {initials(selected.name)}
                  </div>
                  <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "1.05rem" }}>{selected.name}</div>
                  <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>{selected.expertise}</div>
                </div>
                {[
                  ["Email",          selected.email],
                  ["Expertise",      selected.expertise || "—"],
                  ["Experience",     selected.experience || "—"],
                  ["LinkedIn",       selected.linkedinUrl || "—"],
                  ["Certifications", selected.certifications || "—"],
                  ["Joined",         selected.createdAt ? new Date(selected.createdAt).toLocaleDateString("en-IN") : "—"],
                  ["Status",         selected.status || "active"],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: "0.83rem" }}>
                    <span style={{ color: "var(--muted)" }}>{k}</span>
                    <span style={{ fontWeight: 500, maxWidth: "60%", textAlign: "right", wordBreak: "break-all" }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                  {selected.status !== "suspended" ? (
                    <button className="btn btn-warn" style={{ flex: 1, justifyContent: "center" }} onClick={() => updateStatus(selected._id, "suspended")}>
                      Suspend
                    </button>
                  ) : (
                    <button className="btn btn-success" style={{ flex: 1, justifyContent: "center" }} onClick={() => updateStatus(selected._id, "active")}>
                      Restore
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}