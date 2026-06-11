// src/student/MentorList.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";
import { useNavigate } from "react-router-dom";

export const MENTORS = [
  { id: 1, name: "Arjun Mehta",  role: "Sr. Data Scientist @ Google",   exp: "8 yrs",  rating: 4.9, sessions: 124, lang: "English, Hindi",    industry: "Technology", color: "#00d4ff", initials: "AM", price: "₹800/hr"  },
  { id: 2, name: "Priya Sharma", role: "Product Manager @ Flipkart",    exp: "5 yrs",  rating: 4.7, sessions: 89,  lang: "English",            industry: "Technology", color: "#7c3aed", initials: "PS", price: "₹600/hr"  },
  { id: 3, name: "Karan Joshi",  role: "UX Lead @ Adobe",               exp: "6 yrs",  rating: 4.8, sessions: 67,  lang: "English, Gujarati",  industry: "Design",     color: "#10b981", initials: "KJ", price: "₹700/hr"  },
  { id: 4, name: "Neha Patel",   role: "DevOps @ Microsoft",            exp: "4 yrs",  rating: 4.5, sessions: 43,  lang: "English, Hindi",     industry: "Technology", color: "#f59e0b", initials: "NP", price: "₹500/hr"  },
  { id: 5, name: "Rahul Gupta",  role: "Finance Analyst @ HDFC",        exp: "10 yrs", rating: 4.9, sessions: 201, lang: "English, Hindi",     industry: "Finance",    color: "#ef4444", initials: "RG", price: "₹1000/hr" },
  { id: 6, name: "Ananya Roy",   role: "ML Engineer @ Amazon",          exp: "7 yrs",  rating: 4.6, sessions: 98,  lang: "English",            industry: "Technology", color: "#06b6d4", initials: "AR", price: "₹900/hr"  },
];

export default function MentorList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterIndustry, setFilterIndustry] = useState("");
  const [filterLang, setFilterLang] = useState("");

  const filtered = MENTORS.filter(m => {
    const s = search.toLowerCase();
    const matchSearch    = !s || m.name.toLowerCase().includes(s) || m.role.toLowerCase().includes(s) || m.industry.toLowerCase().includes(s);
    const matchIndustry  = !filterIndustry || m.industry === filterIndustry;
    const matchLang      = !filterLang || m.lang.includes(filterLang);
    return matchSearch && matchIndustry && matchLang;
  });

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="Find a Mentor" subtitle="Search and filter mentors to find your perfect match." />
        <div className="page">

          {/* Filters */}
          <div className="card mb" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <input className="form-input" style={{ flex: "1 1 200px" }} placeholder="🔍 Search by name, role, or skill..." value={search} onChange={e => setSearch(e.target.value)} />
            <select className="form-select" style={{ flex: "1 1 160px" }} value={filterIndustry} onChange={e => setFilterIndustry(e.target.value)}>
              <option value="">All Industries</option>
              <option>Technology</option><option>Finance</option><option>Design</option>
            </select>
            <select className="form-select" style={{ flex: "1 1 160px" }} value={filterLang} onChange={e => setFilterLang(e.target.value)}>
              <option value="">All Languages</option>
              <option>English</option><option>Hindi</option><option>Gujarati</option>
            </select>
          </div>

          <div style={{ marginBottom: 12, color: "var(--muted)", fontSize: "0.82rem" }}>
            {filtered.length} mentor{filtered.length !== 1 ? "s" : ""} found
          </div>

          <div className="grid-3">
            {filtered.map(m => (
              <div key={m.id} className="card card-hover" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div className="avatar-circle avatar-md" style={{ background: `${m.color}20`, color: m.color }}>{m.initials}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>{m.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{m.role}</div>
                  </div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, fontSize: "0.75rem" }}>
                  <span className="badge badge-blue">⏱ {m.exp}</span>
                  <span className="badge badge-purple">💬 {m.sessions} sessions</span>
                  <span className="badge badge-green">{m.industry}</span>
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>🌐 {m.lang}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span className="stars">{"★".repeat(Math.floor(m.rating))}</span>
                    <span style={{ fontSize: "0.78rem", color: "var(--muted)", marginLeft: 4 }}>{m.rating}</span>
                  </div>
                  <span style={{ fontWeight: 700, color: "var(--accent3)", fontSize: "0.85rem" }}>{m.price}</span>
                </div>
                {/* Navigate with mentor id — BookSession reads it from useParams */}
                <button
                  className="btn btn-primary"
                  style={{ justifyContent: "center" }}
                  onClick={() => navigate(`/student/book/${m.id}`)}
                >
                  Book Session
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}