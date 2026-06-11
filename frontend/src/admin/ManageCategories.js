// src/admin/ManageCategories.js
import React, { useEffect, useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";
import { categoryAPI } from "../services/api";

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", skills: "", desc: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await categoryAPI.getAll();
      setCategories(res.data.categories || []);
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startEdit = (cat) => {
    setEditing(cat._id);
    setForm({ name: cat.name || "", skills: (cat.skills || []).join(", "), desc: cat.desc || "" });
  };

  const startNew = () => {
    setEditing("new");
    setForm({ name: "", skills: "", desc: "" });
  };

  const save = async () => {
    const skillArr = form.skills.split(",").map(s => s.trim()).filter(Boolean);
    setError("");
    try {
      if (editing === "new") {
        await categoryAPI.create({ name: form.name, skills: skillArr, desc: form.desc });
      } else {
        await categoryAPI.update(editing, { name: form.name, skills: skillArr, desc: form.desc });
      }
      setEditing(null);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Save failed.");
    }
  };

  const del = async (id) => {
    setError("");
    try {
      await categoryAPI.delete(id);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Delete failed.");
    }
  };

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="Career Categories" subtitle="Add, edit or delete career categories and their associated skills." />
        <div className="page">
          {error && <div className="alert alert-danger mb">{error}</div>}
          <div className="grid-2">
            <div className="card">
              <div className="section-head">
                <div className="section-title">Categories</div>
                <button className="btn btn-primary btn-sm" onClick={startNew}>+ Add Category</button>
              </div>
              {loading ? (
                <div style={{ padding: "14px 0", color: "var(--muted)" }}>Loading...</div>
              ) : categories.map((c, i) => (
                <div key={c._id} style={{ padding: "14px 0", borderBottom: i < categories.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontWeight: 700 }}>{c.name}</span>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(c)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(c._id)}>Delete</button>
                    </div>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginBottom: 8 }}>{c.desc}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {(c.skills || []).map(s => <span key={s} className="badge badge-blue">{s}</span>)}
                  </div>
                </div>
              ))}
            </div>

            {editing !== null && (
              <div className="card">
                <div className="section-head">
                  <div className="section-title">{editing === "new" ? "Add New Category" : "Edit Category"}</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>✕</button>
                </div>
                <div className="form-group"><label className="form-label">Category Name</label><input className="form-input" placeholder="e.g., Healthcare" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" placeholder="Brief category overview..." value={form.desc} onChange={e => setForm(f => ({ ...f, desc: e.target.value }))} rows={2} /></div>
                <div className="form-group"><label className="form-label">Skills (comma-separated)</label><textarea className="form-textarea" placeholder="e.g., Python, ML, Statistics" value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))} rows={3} /></div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setEditing(null)}>Cancel</button>
                  <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={save}>Save Category</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}