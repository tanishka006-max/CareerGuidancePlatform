// src/admin/ManageMentors.js
import React, { useState, useEffect } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const API_BASE = "http://localhost:5000/api";

export default function ManageMentors() {
  const [mentors,  setMentors]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState("all");

  useEffect(() => { fetchMentors(); }, []);

  const fetchMentors = async () => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("token");
    try {
      const res  = await fetch(`${API_BASE}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch mentors");
      // Safely handle different response shapes
      const allUsers = data.users || data.data || data || [];
      const userArray = Array.isArray(allUsers) ? allUsers : [];
      setMentors(userArray.filter(u => u.role === "mentor"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}/status`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ status }),
      });
      if (res.ok) {
        setMentors(prev => prev.map(m => m._id === id ? { ...m, status } : m));
      }
    } catch (err) {
      alert("Failed to update mentor status.");
    }
  };

  const deleteMentor = async (id) => {
    if (!window.confirm("Delete this mentor permanently?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setMentors(prev => prev.filter(m => m._id !== id));
    } catch (err) {
      alert("Failed to delete mentor.");
    }
  };

  const filtered = mentors.filter(m => {
    const matchFilter = filter === "all" || m.status === filter ||
      (filter === "active" && !m.status);
    const matchSearch = !search ||
      m.name?.toLowerCase().includes(search.toLowerCase()) ||
      m.email?.toLowerCase().includes(search.toLowerCase()) ||
      m.expertise?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const counts = {
    all:       mentors.length,
    active:    mentors.filter(m => m.status === "active" || !m.status).length,
    suspended: mentors.filter(m => m.status === "suspended").length,
  };

  const initials = (name = "") => name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="Manage Mentors" subtitle="View and manage all registered mentors." />
        <div className="page">

          {/* Stats Row */}
          <div className="stat-grid mb">
            <div className="stat-card blue">
              <div className="stat-label">Total Mentors</div>
              <div className="stat-value blue">{counts.all}</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Active</div>
              <div className="stat-value green">{counts.active}</div>
            </div>
            <div className="stat-card yellow">
              <div className="stat-label">Suspended</div>
              <div className="stat-value yellow">{counts.suspended}</div>
            </div>
            <div className="stat-card purple">
              <div className="stat-label">Total Sessions</div>
              <div className="stat-value purple">
                {mentors.reduce((acc, m) => acc + (m.totalSessions || 0), 0)}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="section-head mb">
              <div className="section-title">🧑‍💼 All Mentors</div>
              <button className="btn btn-ghost btn-sm" onClick={fetchMentors}>↻ Refresh</button>
            </div>

            {/* Search + Filters */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <input
                className="form-input"
                style={{ flex: "1 1 200px", maxWidth: 280 }}
                placeholder="🔍 Search by name, email or expertise..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {["all", "active", "suspended"].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"}`}
                  style={{ textTransform: "capitalize" }}
                >
                  {f} ({counts[f] ?? 0})
                </button>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div className="alert alert-danger mb">⚠️ {error}</div>
            )}

            {/* Loading */}
            {loading ? (
              <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
                Loading mentors...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
                {search ? "No mentors match your search." : "No mentors registered yet."}
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Mentor</th>
                      <th>Email</th>
                      <th>Expertise</th>
                      <th>Experience</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(m => (
                      <tr key={m._id}>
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
                        <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{m.experience || "—"}</td>
                        <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                          {m.createdAt ? new Date(m.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                        </td>
                        <td>
                          <span className={`badge ${
                            m.status === "suspended" ? "badge-yellow" :
                            m.status === "banned"    ? "badge-red"    : "badge-green"
                          }`}>
                            {m.status || "active"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            {(m.status === "active" || !m.status) &&
                              <button className="btn btn-warn btn-sm" onClick={() => updateStatus(m._id, "suspended")}>Suspend</button>
                            }
                            {m.status === "suspended" &&
                              <button className="btn btn-success btn-sm" onClick={() => updateStatus(m._id, "active")}>Restore</button>
                            }
                            <button className="btn btn-danger btn-sm" onClick={() => deleteMentor(m._id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}