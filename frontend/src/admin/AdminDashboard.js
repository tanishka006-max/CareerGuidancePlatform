// src/pages/AdminDashboard.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar, Topbar } from "../components/Sidebar";

const API_BASE = "http://localhost:5000/api";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("all"); // all | student | mentor
  const [stats,   setStats]   = useState({ total: 0, students: 0, mentors: 0 });

  // ── Guard: only admin can see this page ──────────────────────
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (user.role !== "admin") {
      navigate("/login");
      return;
    }
    fetchUsers();
  }, []);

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
      const allUsers = data.users || [];
      setUsers(allUsers);
      setStats({
        total:    allUsers.length,
        students: allUsers.filter(u => u.role === "student").length,
        mentors:  allUsers.filter(u => u.role === "mentor").length,
      });
    } catch (err) {
      // Fallback: show empty state with error
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}`, {
        method:  "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setUsers(prev => prev.filter(u => u._id !== id));
        setStats(s => ({ ...s, total: s.total - 1 }));
      }
    } catch (err) {
      alert("Failed to delete user.");
    }
  };

  const toggleSuspend = async (id, currentStatus) => {
    const token     = localStorage.getItem("token");
    const newStatus = currentStatus === "suspended" ? "active" : "suspended";
    try {
      const res = await fetch(`${API_BASE}/admin/users/${id}/status`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => u._id === id ? { ...u, status: newStatus } : u));
      }
    } catch (err) {
      alert("Failed to update user status.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const filtered = users.filter(u => {
    const matchRole   = filter === "all" || u.role === filter;
    const matchSearch = !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch && u.role !== "admin";
  });

  const initials = (name = "") => name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const avatarColor = (role) => role === "mentor" ? "rgba(124,58,237,0.15)" : "rgba(0,212,255,0.15)";
  const avatarText  = (role) => role === "mentor" ? "#a78bfa" : "var(--accent)";

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar
          title="Admin Dashboard"
          subtitle="Manage all users — students and mentors."
        />
        <div className="page">

          {/* ── Stat Cards ── */}
          <div className="stat-grid mb">
            <div className="stat-card blue">
              <div className="stat-label">Total Users</div>
              <div className="stat-value blue">{stats.total}</div>
              <div className="stat-sub">Registered accounts</div>
            </div>
            <div className="stat-card purple">
              <div className="stat-label">Students</div>
              <div className="stat-value purple">{stats.students}</div>
              <div className="stat-sub">Active learners</div>
            </div>
            <div className="stat-card green">
              <div className="stat-label">Mentors</div>
              <div className="stat-value green">{stats.mentors}</div>
              <div className="stat-sub">Registered mentors</div>
            </div>
            <div className="stat-card yellow">
              <div className="stat-label">Admin</div>
              <div className="stat-value yellow">1</div>
              <div className="stat-sub">Single admin access</div>
            </div>
          </div>

          {/* ── User Management ── */}
          <div className="card">
            <div className="section-head mb">
              <div className="section-title">👥 User Management</div>
              <button className="btn btn-ghost btn-sm" onClick={fetchUsers}>↻ Refresh</button>
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <input
                className="form-input"
                style={{ flex: "1 1 200px", maxWidth: 300 }}
                placeholder="🔍 Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {["all", "student", "mentor"].map(f => (
                <button
                  key={f}
                  className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"}`}
                  onClick={() => setFilter(f)}
                  style={{ textTransform: "capitalize" }}
                >
                  {f === "all" ? `All (${users.filter(u => u.role !== "admin").length})` : `${f}s (${users.filter(u => u.role === f).length})`}
                </button>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div className="alert alert-danger mb">
                ⚠️ {error} — Make sure backend is running and admin route exists.
              </div>
            )}

            {/* Loading */}
            {loading ? (
              <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
                Loading users...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
                {search ? "No users match your search." : "No users registered yet."}
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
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
                            <div
                              className="avatar-circle avatar-sm"
                              style={{ background: avatarColor(u.role), color: avatarText(u.role) }}
                            >
                              {initials(u.name)}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{u.name}</div>
                              <div style={{ color: "var(--muted)", fontSize: "0.75rem" }}>{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${u.role === "mentor" ? "badge-purple" : "badge-blue"}`}>
                            {u.role}
                          </span>
                        </td>
                        <td style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                        </td>
                        <td>
                          <span className={`badge ${u.status === "suspended" ? "badge-red" : "badge-green"}`}>
                            {u.status || "active"}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 8 }}>
                            <button
                              className={`btn btn-sm ${u.status === "suspended" ? "btn-success" : "btn-warn"}`}
                              onClick={() => toggleSuspend(u._id, u.status || "active")}
                            >
                              {u.status === "suspended" ? "Activate" : "Suspend"}
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => deleteUser(u._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Logout ── */}
          <div style={{ marginTop: 24, textAlign: "right" }}>
            <button className="btn btn-danger" onClick={handleLogout}>
              🔒 Logout Admin
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}