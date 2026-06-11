// src/Mentor/UpdateAvailability.js
import React, { useState } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const times = ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"];

const initSlots = { Mon: [], Tue: ["3:00 PM", "4:00 PM", "5:00 PM"], Wed: [], Thu: ["3:00 PM", "4:00 PM"], Fri: ["10:00 AM", "11:00 AM"], Sat: [], Sun: [] };

export default function UpdateAvailability() {
  const [slots, setSlots] = useState(initSlots);
  const [saved, setSaved] = useState(false);

  const toggle = (day, time) => {
    setSlots(s => {
      const existing = s[day] || [];
      return { ...s, [day]: existing.includes(time) ? existing.filter(t => t !== time) : [...existing, time] };
    });
    setSaved(false);
  };

  const save = () => setSaved(true);

  return (
    <div className="layout">
      <Sidebar role="mentor" />
      <div className="main-content">
        <Topbar title="Update Availability" subtitle="Toggle your available time slots for each day." />
        <div className="page">
          {saved && <div className="alert alert-success mb">✓ Availability saved successfully! Students can now book these slots.</div>}

          <div className="card mb">
            <div className="section-head">
              <div className="section-title">Weekly Availability</div>
              <button className="btn btn-primary btn-sm" onClick={save}>Save Changes</button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ minWidth: 700 }}>
                <thead>
                  <tr>
                    <th style={{ width: 100 }}>Time</th>
                    {days.map(d => <th key={d} style={{ textAlign: "center" }}>{d}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {times.map(t => (
                    <tr key={t}>
                      <td style={{ fontSize: "0.78rem", color: "var(--muted)", fontWeight: 500 }}>{t}</td>
                      {days.map(d => {
                        const avail = (slots[d] || []).includes(t);
                        return (
                          <td key={d} style={{ textAlign: "center" }}>
                            <div onClick={() => toggle(d, t)} style={{ width: 28, height: 28, borderRadius: 8, margin: "auto", cursor: "pointer", background: avail ? "var(--accent3)" : "var(--surface2)", border: `1.5px solid ${avail ? "var(--accent3)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", color: avail ? "var(--bg)" : "transparent", fontWeight: 700, transition: "all 0.15s" }}>
                              {avail ? "✓" : ""}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 12, fontSize: "0.75rem" }}>
              <span><span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 3, background: "var(--accent3)", marginRight: 6 }} />Available</span>
              <span><span style={{ display: "inline-block", width: 12, height: 12, borderRadius: 3, background: "var(--surface2)", border: "1px solid var(--border)", marginRight: 6 }} />Unavailable</span>
            </div>
          </div>

          <div className="card">
            <div className="section-head"><div className="section-title">🤖 AI Slot Recommendations</div></div>
            <div className="alert alert-info mb-sm">Based on your booking history, here are the optimal time slots:</div>
            {[
              { slot: "Tuesday, 3:00–6:00 PM", reason: "70% of your bookings occur in this window", confidence: 94 },
              { slot: "Thursday, 3:00–5:00 PM", reason: "High student activity period on platform", confidence: 87 },
              { slot: "Friday, 10:00 AM–12:00 PM", reason: "Good completion rate for morning sessions", confidence: 76 },
            ].map((s, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: i < 2 ? "1px solid var(--border)" : "none" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.88rem", marginBottom: 3 }}>{s.slot}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{s.reason}</div>
                </div>
                <span className="badge badge-green">{s.confidence}% confidence</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}