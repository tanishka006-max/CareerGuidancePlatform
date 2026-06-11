// src/admin/ManageUsers.js
import React, { useState, useEffect } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const API_BASE = "http://localhost:5000/api";

export default function ManageUsers() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [filter,  setFilter]  = useState("all");
  const [search,  setSearch]  = useState("");

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("token");
    try {
      const res  = await fetch(`${API_BASE}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch users");
      // Safely handle different response shapes
      const allUsers = data.users || data.data || data || [];
      const userArray = Array.isArray(allUsers) ? allUsers : [];
      setUsers(userArray.filter(u => u.role === "student"));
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
        setUsers(prev => prev.map(u => u._id === id ? { ...u, status } : u));
      }
    } catch (err) {
      alert("Failed to update user status.");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user permanently?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      alert("Failed to delete user.");
    }
  };

  const filtered = users.filter(u => {
    const matchFilter = filter === "all" || u.status === filter;
    const matchSearch = !search ||
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const counts = {
    all:       users.length,
    active:    users.filter(u => u.status === "active" || !u.status).length,
    suspended: users.filter(u => u.status === "suspended").length,
    banned:    users.filter(u => u.status === "banned").length,
  };

  const initials = (name = "") => name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="Manage Users" subtitle="View and manage all registered students." />
        <div className="page">

          {/* Stats Row */}
          <div className="stat-grid mb">
            <div className="stat-card blue">
              <div className="stat-label">Total Students</div>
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
              <div className="stat-label">Banned</div>
              <div className="stat-value purple">{counts.banned}</div>
            </div>
          </div>

          <div className="card">
            <div className="section-head mb">
              <div className="section-title">👥 All Students</div>
              <button className="btn btn-ghost btn-sm" onClick={fetchUsers}>↻ Refresh</button>
            </div>

            {/* Filters + Search */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <input
                className="form-input"
                style={{ flex: "1 1 200px", maxWidth: 280 }}
                placeholder="🔍 Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {["all", "active", "suspended", "banned"].map(f => (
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
                Loading students...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
                {search ? "No students match your search." : "No students registered yet."}
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Email</th>
                      <th>Education</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(u => (
                      <tr key={u._id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div className="avatar-circle avatar-sm" style={{ background: "rgba(0,212,255,0.15)", color: "var(--accent)" }}>
                              {initials(u.name)}
                            </div>
                            <span style={{ fontWeight: 600 }}>{u.name}</span>
                          </div>
                        </td>
                        <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{u.email}</td>
                        <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{u.education || "—"}</td>
                        <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                        </td>
                        <td>
                          <span className={`badge ${
                            u.status === "suspended" ? "badge-yellow" :
                            u.status === "banned"    ? "badge-red"    : "badge-green"
                          }`}>
                            {u.status || "active"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            {(u.status === "active" || !u.status) && <>
                              <button className="btn btn-warn btn-sm"    onClick={() => updateStatus(u._id, "suspended")}>Suspend</button>
                              <button className="btn btn-danger btn-sm"  onClick={() => updateStatus(u._id, "banned")}>Ban</button>
                            </>}
                            {u.status === "suspended" && <>
                              <button className="btn btn-success btn-sm" onClick={() => updateStatus(u._id, "active")}>Restore</button>
                              <button className="btn btn-danger btn-sm"  onClick={() => updateStatus(u._id, "banned")}>Ban</button>
                            </>}
                            {u.status === "banned" &&
                              <button className="btn btn-success btn-sm" onClick={() => updateStatus(u._id, "active")}>Restore</button>
                            }
                            <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u._id)}>Delete</button>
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