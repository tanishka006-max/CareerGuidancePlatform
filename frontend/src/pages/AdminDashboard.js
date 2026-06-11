// src/pages/AdminDashboard.js
import React from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar, Topbar, StatCard } from "../components/Sidebar";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const quickLinks = [
    { label: "Mentor Approvals", path: "/admin/mentor-approval", badge: "5 Pending", color: "var(--warn)" },
    { label: "User Reports", path: "/admin/users", badge: "2 Flagged", color: "var(--danger)" },
    { label: "Quiz Config", path: "/admin/quiz-config", badge: "Update", color: "var(--accent2)" },
    { label: "Blog Manager", path: "/admin/blog", badge: "3 Drafts", color: "var(--accent3)" },
  ];

  const recentActivity = [
    { msg: "New mentor application: Arjun Mehta", time: "2 min ago", type: "yellow" },
    { msg: "User suspended: @toxic_user_99", time: "18 min ago", type: "red" },
    { msg: "AI model retrained successfully", time: "1 hr ago", type: "green" },
    { msg: "Monthly report generated: Jan 2026", time: "3 hrs ago", type: "blue" },
    { msg: "Career category updated: Data Science", time: "5 hrs ago", type: "purple" },
    { msg: "New mentor application: Priya Sharma", time: "6 hrs ago", type: "yellow" },
  ];

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="Admin Dashboard" subtitle="Welcome back! Here's what needs your attention." />
        <div className="page">

          <div className="stat-grid mb">
            <StatCard label="Total Users" value="12,438" sub="+8.2% this month" cls="blue" />
            <StatCard label="Active Mentors" value="342" sub="5 pending approval" cls="purple" />
            <StatCard label="Sessions Today" value="89" sub="↑ 23% vs yesterday" cls="green" />
            <StatCard label="Platform Uptime" value="99.7%" sub="Last 30 days" cls="yellow" />
          </div>

          <div className="grid-2 mb">
            {/* Quick Actions */}
            <div className="card">
              <div className="section-head"><div className="section-title">Quick Actions</div></div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {quickLinks.map(q => (
                  <div key={q.label} onClick={() => navigate(q.path)} className="card-sm card-hover"
                    style={{ cursor: "pointer", borderLeft: `3px solid ${q.color}`, padding: 14 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.88rem", marginBottom: 4 }}>{q.label}</div>
                    <div style={{ fontSize: "0.72rem", color: q.color }}>{q.badge}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <div className="section-head"><div className="section-title">Recent Activity</div></div>
              {recentActivity.map((a, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "10px 0", borderBottom: i < recentActivity.length - 1 ? "1px solid var(--border)" : "none", gap: 8 }}>
                  <span style={{ fontSize: "0.82rem", flex: 1 }}>{a.msg}</span>
                  <span className={`badge badge-${a.type}`} style={{ whiteSpace: "nowrap", flexShrink: 0 }}>{a.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid-2">
            {/* AI Feedback Loop */}
            <div className="card">
              <div className="section-head">
                <div className="section-title">🤖 AI Feedback Loop</div>
                <button className="btn btn-primary btn-sm">Trigger Retrain</button>
              </div>
              {[
                { label: "Training Data Points", val: "248,391", color: "var(--accent)" },
                { label: "Last Retrain", val: "Feb 18, 2026", color: "var(--accent3)" },
                { label: "Model Accuracy", val: "94.2%", color: "var(--accent2)" },
                { label: "Next Scheduled", val: "Feb 25, 2026", color: "var(--warn)" },
              ].map(m => (
                <div key={m.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                  <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>{m.label}</span>
                  <span style={{ fontWeight: 700, color: m.color, fontFamily: "var(--font-head)" }}>{m.val}</span>
                </div>
              ))}
            </div>

            {/* System Snapshot */}
            <div className="card">
              <div className="section-head"><div className="section-title">System Snapshot</div></div>
              {[
                { label: "API Response Time", val: 97, cls: "green" },
                { label: "Database Load", val: 42, cls: "blue" },
                { label: "Cache Hit Rate", val: 88, cls: "purple" },
                { label: "CDN Uptime", val: 99, cls: "green" },
              ].map(h => (
                <div key={h.label} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: "0.8rem" }}>
                    <span style={{ color: "var(--muted)" }}>{h.label}</span>
                    <span style={{ fontWeight: 600 }}>{h.val}%</span>
                  </div>
                  <div className="progress-bar progress-h6"><div className={`progress-fill ${h.cls}`} style={{ width: `${h.val}%` }} /></div>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 4 }} onClick={() => navigate("/admin/health")}>View Full Health Report</button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}