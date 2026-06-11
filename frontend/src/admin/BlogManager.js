// src/admin/BlogManager.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const initialPosts = [
  { id: 1, title: "Top 10 Career Paths for 2026", category: "Career Advice", status: "published", date: "Feb 15, 2026", views: 1234 },
  { id: 2, title: "How to Crack a Data Science Interview", category: "Interview Prep", status: "published", date: "Feb 10, 2026", views: 3421 },
  { id: 3, title: "Building Your Personal Brand on LinkedIn", category: "Personal Branding", status: "draft", date: "Feb 18, 2026", views: 0 },
  { id: 4, title: "AI Skills Every Professional Needs in 2026", category: "Trending", status: "draft", date: "Feb 19, 2026", views: 0 },
];

export default function BlogManager() {
  const [posts, setPosts] = useState(initialPosts);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: "", category: "", content: "", status: "draft" });

  const save = () => {
    if (editing === "new") {
      setPosts(p => [...p, { id: Date.now(), ...form, date: "Today", views: 0 }]);
    } else {
      setPosts(p => p.map(x => x.id === editing ? { ...x, ...form } : x));
    }
    setEditing(null);
  };

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="Blog Manager" subtitle="Manage and publish career guidance blog articles." />
        <div className="page">
          <div className="grid-2">
            <div className="card">
              <div className="section-head">
                <div className="section-title">Blog Posts</div>
                <button className="btn btn-primary btn-sm" onClick={() => { setEditing("new"); setForm({ title: "", category: "", content: "", status: "draft" }); }}>+ New Post</button>
              </div>
              {posts.map((p, i) => (
                <div key={p.id} style={{ padding: "12px 0", borderBottom: i < posts.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{p.title}</span>
                    <span className={`badge ${p.status === "published" ? "badge-green" : "badge-yellow"}`}>{p.status}</span>
                  </div>
                  <div style={{ display: "flex", gap: 12, fontSize: "0.75rem", color: "var(--muted)", marginBottom: 8 }}>
                    <span>{p.category}</span><span>{p.date}</span>{p.views > 0 && <span>👁 {p.views.toLocaleString()}</span>}
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(p.id); setForm({ title: p.title, category: p.category, content: "", status: p.status }); }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => setPosts(x => x.filter(b => b.id !== p.id))}>Delete</button>
                  </div>
                </div>
              ))}
            </div>

            {editing !== null && (
              <div className="card">
                <div className="section-head">
                  <div className="section-title">{editing === "new" ? "New Post" : "Edit Post"}</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>✕</button>
                </div>
                <div className="form-group"><label className="form-label">Title</label><input className="form-input" placeholder="Article title..." value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Category</label><input className="form-input" placeholder="e.g., Career Advice" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} /></div>
                  <div className="form-group"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}><option value="draft">Draft</option><option value="published">Published</option></select></div>
                </div>
                <div className="form-group"><label className="form-label">Content</label><textarea className="form-textarea" placeholder="Write your article content here..." value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={6} /></div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setEditing(null)}>Cancel</button>
                  <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={save}>Save Post</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}