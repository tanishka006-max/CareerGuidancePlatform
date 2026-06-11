// src/admin/AptitudeTestConfig.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const initialQs = [
  { id: 1, q: "Do you prefer working with data or people?", opts: ["Mostly data", "Mix of both", "Mostly people", "Creative work"], cat: "Personality" },
  { id: 2, q: "How do you handle ambiguity in tasks?", opts: ["Love it", "Manage okay", "Prefer structure", "Dislike it"], cat: "Adaptability" },
  { id: 3, q: "Which environment excites you most?", opts: ["Startup", "Corporate", "Freelance", "Non-profit"], cat: "Work Style" },
  { id: 4, q: "What's your strongest skill area?", opts: ["Analytical thinking", "Technical skills", "Leadership", "Creativity"], cat: "Strengths" },
];

export default function AptitudeTestConfig() {
  const [questions, setQuestions] = useState(initialQs);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ q: "", opts: ["", "", "", ""], cat: "" });

  const startEdit = (q) => { setEditing(q.id); setForm({ q: q.q, opts: [...q.opts], cat: q.cat }); };
  const startNew = () => { setEditing("new"); setForm({ q: "", opts: ["", "", "", ""], cat: "" }); };

  const save = () => {
    const opts = form.opts.filter(Boolean);
    if (editing === "new") {
      setQuestions(q => [...q, { id: Date.now(), q: form.q, opts, cat: form.cat }]);
    } else {
      setQuestions(q => q.map(x => x.id === editing ? { ...x, q: form.q, opts, cat: form.cat } : x));
    }
    setEditing(null);
  };

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="Aptitude Test Config" subtitle="Configure and update career aptitude quiz questions." />
        <div className="page">
          <div className="grid-2">
            <div className="card">
              <div className="section-head">
                <div className="section-title">Quiz Questions ({questions.length})</div>
                <button className="btn btn-primary btn-sm" onClick={startNew}>+ Add Question</button>
              </div>
              {questions.map((q, i) => (
                <div key={q.id} style={{ padding: "14px 0", borderBottom: i < questions.length - 1 ? "1px solid var(--border)" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <div style={{ flex: 1, paddingRight: 12 }}>
                      <span className="badge badge-purple" style={{ marginRight: 8, marginBottom: 6 }}>{q.cat}</span>
                      <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>Q{i + 1}. {q.q}</div>
                    </div>
                    <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(q)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setQuestions(x => x.filter(z => z.id !== q.id))}>Del</button>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {q.opts.map(o => <span key={o} className="badge badge-blue">{o}</span>)}
                  </div>
                </div>
              ))}
            </div>

            {editing !== null && (
              <div className="card">
                <div className="section-head">
                  <div className="section-title">{editing === "new" ? "New Question" : "Edit Question"}</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>✕</button>
                </div>
                <div className="form-group"><label className="form-label">Category</label><input className="form-input" placeholder="e.g., Personality" value={form.cat} onChange={e => setForm(f => ({ ...f, cat: e.target.value }))} /></div>
                <div className="form-group"><label className="form-label">Question</label><textarea className="form-textarea" placeholder="Enter the quiz question..." value={form.q} onChange={e => setForm(f => ({ ...f, q: e.target.value }))} rows={2} /></div>
                <div className="form-label" style={{ marginBottom: 8 }}>Answer Options</div>
                {[0, 1, 2, 3].map(i => (
                  <div key={i} className="form-group">
                    <input className="form-input" placeholder={`Option ${i + 1}`} value={form.opts[i]} onChange={e => { const o = [...form.opts]; o[i] = e.target.value; setForm(f => ({ ...f, opts: o })); }} />
                  </div>
                ))}
                <div style={{ display: "flex", gap: 10 }}>
                  <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setEditing(null)}>Cancel</button>
                  <button className="btn btn-primary" style={{ flex: 2, justifyContent: "center" }} onClick={save}>Save Question</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}