// src/Mentor/ResourceUpload.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const initial = [
  { id: 1, name: "DS_Resume_Template.docx", type: "Template", size: "24 KB", sharedWith: "Anjali K.", date: "Feb 18" },
  { id: 2, name: "ML_Roadmap_2026.pdf", type: "Guide", size: "1.2 MB", sharedWith: "All Students", date: "Feb 15" },
  { id: 3, name: "Python_Cheatsheet.pdf", type: "Reference", size: "345 KB", sharedWith: "Rohan M.", date: "Feb 10" },
  { id: 4, name: "Interview_Questions_DS.pdf", type: "Interview Prep", size: "890 KB", sharedWith: "All Students", date: "Feb 5" },
];

export default function ResourceUpload() {
  const [resources, setResources] = useState(initial);
  const [form, setForm] = useState({ name: "", type: "Guide", sharedWith: "All Students" });
  const [showForm, setShowForm] = useState(false);

  const upload = () => {
    if (!form.name) return;
    setResources(r => [...r, { ...form, id: Date.now(), size: "—", date: "Today" }]);
    setForm({ name: "", type: "Guide", sharedWith: "All Students" });
    setShowForm(false);
  };

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="Resource Upload" subtitle="Share career resources with your students." />
        <div className="page">
          {showForm && (
            <div className="card mb">
              <div className="section-head"><div className="section-title">Upload New Resource</div><button className="btn btn-ghost btn-sm" onClick={() => setShowForm(false)}>✕</button></div>
              <div style={{ border: "2px dashed var(--border)", borderRadius: 12, padding: 32, textAlign: "center", marginBottom: 16, cursor: "pointer" }} onDragOver={e => e.preventDefault()}>
                <div style={{ fontSize: "2rem", marginBottom: 8 }}>📁</div>
                <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>Drag & drop files here or <span style={{ color: "var(--accent)", cursor: "pointer" }}>browse</span></div>
                <div style={{ fontSize: "0.72rem", color: "var(--muted)", marginTop: 4 }}>PDF, DOCX, PPTX — Max 10MB</div>
              </div>
              <div className="form-row mb-sm">
                <div className="form-group"><label className="form-label">File Name / Title</label><input className="form-input" placeholder="e.g., Python Cheatsheet" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Resource Type</label><select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}><option>Guide</option><option>Template</option><option>Reference</option><option>Interview Prep</option><option>Roadmap</option></select></div>
              </div>
              <div className="form-group"><label className="form-label">Share With</label><select className="form-select" value={form.sharedWith} onChange={e => setForm(f => ({ ...f, sharedWith: e.target.value }))}><option>All Students</option><option>Anjali K.</option><option>Rohan M.</option><option>Deepa S.</option></select></div>
              <button className="btn btn-primary" onClick={upload} disabled={!form.name}>Upload Resource</button>
            </div>
          )}

          <div className="card">
            <div className="section-head">
              <div className="section-title">Uploaded Resources</div>
              <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Upload New</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>File</th><th>Type</th><th>Size</th><th>Shared With</th><th>Date</th><th>Action</th></tr></thead>
                <tbody>
                  {resources.map(r => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 500 }}>📄 {r.name}</td>
                      <td><span className="badge badge-blue">{r.type}</span></td>
                      <td style={{ color: "var(--muted)" }}>{r.size}</td>
                      <td>{r.sharedWith}</td>
                      <td style={{ color: "var(--muted)" }}>{r.date}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button className="btn btn-ghost btn-sm">Download</button>
                          <button className="btn btn-danger btn-sm" onClick={() => setResources(x => x.filter(z => z.id !== r.id))}>Remove</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}