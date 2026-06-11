// src/student/CareerTracker.js
import React, { useState, useEffect } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const DEFAULT_MILESTONES = [
  { id: 1, title: "Complete Python Basics",       category: "Skill",       due: "", status: "done",   priority: "high"   },
  { id: 2, title: "Finish Statistics Course",      category: "Skill",       due: "", status: "done",   priority: "high"   },
  { id: 3, title: "Build first portfolio project", category: "Project",     due: "", status: "active", priority: "high"   },
  { id: 4, title: "Update LinkedIn Profile",       category: "Networking",  due: "", status: "active", priority: "medium" },
  { id: 5, title: "Apply to 3 internships",        category: "Application", due: "", status: "todo",   priority: "high"   },
  { id: 6, title: "Complete ML Foundations",       category: "Skill",       due: "", status: "todo",   priority: "medium" },
  { id: 7, title: "Attend industry webinar",       category: "Networking",  due: "", status: "todo",   priority: "low"    },
];

const PRIORITY_COLOR = { high: "var(--danger)", medium: "var(--warn)", low: "var(--accent3)" };
const EMPTY_FORM     = { title: "", category: "Skill", due: "", priority: "medium" };

export default function CareerTracker() {
  const user   = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user.id || user._id || "guest";
  const key    = `careerTracker_${userId}`;

  const [milestones, setMilestones] = useState([]);
  const [filter,     setFilter]     = useState("all");
  const [showAdd,    setShowAdd]    = useState(false);
  const [editId,     setEditId]     = useState(null);
  const [form,       setForm]       = useState(EMPTY_FORM);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    setMilestones(saved || DEFAULT_MILESTONES);
  }, [key]);

  // Save to localStorage whenever milestones change
  const save = (updated) => {
    setMilestones(updated);
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const toggle = (id) => save(milestones.map(m =>
    m.id === id ? { ...m, status: m.status === "done" ? "todo" : "done" } : m
  ));

  const deleteMilestone = (id) => save(milestones.filter(m => m.id !== id));

  const openEdit = (m) => {
    setEditId(m.id);
    setForm({ title: m.title, category: m.category, due: m.due, priority: m.priority });
    setShowAdd(true);
  };

  const openAdd = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setShowAdd(true);
  };

  const saveMilestone = () => {
    if (!form.title.trim()) return;
    if (editId) {
      save(milestones.map(m => m.id === editId ? { ...m, ...form } : m));
    } else {
      save([...milestones, { ...form, id: Date.now(), status: "todo" }]);
    }
    setShowAdd(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const filtered = filter === "all" ? milestones : milestones.filter(m => m.status === filter);
  const done     = milestones.filter(m => m.status === "done").length;
  const active   = milestones.filter(m => m.status === "active").length;
  const pct      = milestones.length > 0 ? Math.round((done / milestones.length) * 100) : 0;

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="Career Tracker" subtitle="Track every milestone on your career journey." />
        <div className="page">

          {/* Stats */}
          <div className="stat-grid mb">
            <div className="stat-card blue"><div className="stat-label">Total Milestones</div><div className="stat-value blue">{milestones.length}</div></div>
            <div className="stat-card green"><div className="stat-label">Completed</div><div className="stat-value green">{done}</div></div>
            <div className="stat-card yellow"><div className="stat-label">In Progress</div><div className="stat-value yellow">{active}</div></div>
            <div className="stat-card purple"><div className="stat-label">Overall Progress</div><div className="stat-value purple">{pct}%</div></div>
          </div>

          {/* Progress bar */}
          <div className="card mb">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.85rem" }}>
              <span style={{ fontWeight: 600 }}>Overall Career Progress</span>
              <span style={{ color: "var(--accent3)", fontWeight: 700 }}>{pct}%</span>
            </div>
            <div className="progress-bar progress-h8">
              <div className="progress-fill blue" style={{ width: `${pct}%` }} />
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 6 }}>
              {done} of {milestones.length} milestones completed
            </div>
          </div>

          <div className="card">
            <div className="section-head mb">
              <div className="section-title">My Milestones</div>
              <div style={{ display: "flex", gap: 8 }}>
                {["all", "done", "active", "todo"].map(f => (
                  <button key={f} className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"}`}
                    onClick={() => setFilter(f)} style={{ textTransform: "capitalize" }}>
                    {f}
                  </button>
                ))}
                <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add</button>
              </div>
            </div>

            {/* Add / Edit Form */}
            {showAdd && (
              <div className="card-sm mb" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}>
                <div style={{ fontWeight: 600, marginBottom: 12 }}>{editId ? "✏️ Edit Milestone" : "➕ Add Milestone"}</div>
                <div className="form-row mb-sm">
                  <div className="form-group">
                    <label className="form-label">Title *</label>
                    <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Complete ML course" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input className="form-input" type="date" value={form.due} onChange={e => setForm(f => ({ ...f, due: e.target.value }))} />
                  </div>
                </div>
                <div className="form-row mb-sm">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                      <option>Skill</option><option>Project</option><option>Networking</option><option>Application</option><option>Certification</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select className="form-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                      <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => { setShowAdd(false); setEditId(null); }}>Cancel</button>
                  <button className="btn btn-primary btn-sm" onClick={saveMilestone} disabled={!form.title.trim()}>
                    {editId ? "Update" : "Save Milestone"}
                  </button>
                </div>
              </div>
            )}

            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: 32, color: "var(--muted)" }}>
                No {filter === "all" ? "" : filter} milestones yet.
              </div>
            ) : filtered.map((m, i) => (
              <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none" }}>
                {/* Checkbox */}
                <div onClick={() => toggle(m.id)}
                  style={{ width: 24, height: 24, borderRadius: 6, border: `2px solid ${m.status === "done" ? "var(--accent3)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", background: m.status === "done" ? "var(--accent3)" : "transparent", flexShrink: 0, fontSize: "0.75rem", color: "var(--bg)", fontWeight: 700 }}>
                  {m.status === "done" ? "✓" : ""}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, textDecoration: m.status === "done" ? "line-through" : "none", color: m.status === "done" ? "var(--muted)" : "var(--text)", fontSize: "0.88rem" }}>
                    {m.title}
                  </div>
                  {m.due && <div style={{ fontSize: "0.72rem", color: "var(--muted)", marginTop: 2 }}>Due: {m.due}</div>}
                </div>

                <span className="badge badge-blue" style={{ fontSize: "0.7rem" }}>{m.category}</span>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: PRIORITY_COLOR[m.priority], flexShrink: 0 }} title={`${m.priority} priority`} />
                {m.status === "active" && <span className="badge badge-yellow">Active</span>}

                {/* Actions */}
                <div style={{ display: "flex", gap: 4 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(m)}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteMilestone(m.id)}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}