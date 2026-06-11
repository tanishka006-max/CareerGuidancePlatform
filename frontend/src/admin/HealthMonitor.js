// src/admin/HealthMonitor.js
import React, { useState, useEffect } from "react";
import { Sidebar, Topbar, StatCard } from "../components/Sidebar";

const logs = [
  { time: "14:32:01", level: "INFO", msg: "API request /api/mentors responded in 142ms" },
  { time: "14:31:58", level: "INFO", msg: "User session created: user_id=4821" },
  { time: "14:31:50", level: "WARN", msg: "DB query exceeded 500ms threshold: sessions_table" },
  { time: "14:31:30", level: "INFO", msg: "AI model inference completed in 230ms" },
  { time: "14:30:10", level: "ERROR", msg: "Failed to send email notification: SMTP timeout" },
  { time: "14:29:55", level: "INFO", msg: "Cache invalidated: career_paths_cache" },
  { time: "14:28:00", level: "WARN", msg: "High memory usage detected: 78% on server-02" },
  { time: "14:25:30", level: "INFO", msg: "Scheduled AI retrain job enqueued" },
];

export default function HealthMonitor() {
  const [metrics, setMetrics] = useState({ api: 97, db: 42, cache: 88, cdn: 99, memory: 72, cpu: 34 });
  const [uptime] = useState("99.7%");

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(m => ({
        api: Math.min(100, Math.max(80, m.api + (Math.random() - 0.5) * 4)),
        db: Math.min(100, Math.max(20, m.db + (Math.random() - 0.5) * 6)),
        cache: Math.min(100, Math.max(70, m.cache + (Math.random() - 0.5) * 3)),
        cdn: Math.min(100, Math.max(95, m.cdn + (Math.random() - 0.4) * 1)),
        memory: Math.min(95, Math.max(50, m.memory + (Math.random() - 0.5) * 5)),
        cpu: Math.min(90, Math.max(15, m.cpu + (Math.random() - 0.5) * 8)),
      }));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const levelColor = { INFO: "var(--accent)", WARN: "var(--warn)", ERROR: "var(--danger)" };

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="System Health Monitor" subtitle="Real-time platform uptime and database logs." />
        <div className="page">
          <div className="stat-grid mb">
            <StatCard label="Platform Uptime" value={uptime} sub="Last 30 days" cls="green" />
            <StatCard label="API Response" value={`${Math.round(metrics.api)}%`} sub="Health score" cls="blue" />
            <StatCard label="DB Load" value={`${Math.round(metrics.db)}%`} sub={metrics.db > 70 ? "⚠ High" : "Normal"} cls={metrics.db > 70 ? "yellow" : "green"} />
            <StatCard label="Error Rate" value="0.3%" sub="Last 24hrs" cls="purple" />
          </div>

          <div className="grid-2 mb">
            <div className="card">
              <div className="section-head">
                <div className="section-title">Live Metrics</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.75rem", color: "var(--accent3)" }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent3)", animation: "pulse 1.5s infinite" }} />
                  Live
                </div>
              </div>
              {[
                { label: "API Response Health", val: metrics.api, cls: metrics.api > 90 ? "green" : "yellow" },
                { label: "Database Load", val: metrics.db, cls: metrics.db > 70 ? "yellow" : "blue" },
                { label: "Cache Hit Rate", val: metrics.cache, cls: "green" },
                { label: "CDN Uptime", val: metrics.cdn, cls: "green" },
                { label: "Memory Usage", val: metrics.memory, cls: metrics.memory > 80 ? "yellow" : "blue" },
                { label: "CPU Usage", val: metrics.cpu, cls: metrics.cpu > 75 ? "yellow" : "blue" },
              ].map(h => (
                <div key={h.label} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: "0.8rem" }}>
                    <span style={{ color: "var(--muted)" }}>{h.label}</span>
                    <span style={{ fontWeight: 700 }}>{Math.round(h.val)}%</span>
                  </div>
                  <div className="progress-bar progress-h6"><div className={`progress-fill ${h.cls}`} style={{ width: `${h.val}%`, transition: "width 1s ease" }} /></div>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="section-head">
                <div className="section-title">Server Status</div>
              </div>
              {[
                { server: "server-01 (Primary)", status: "online", load: 34 },
                { server: "server-02 (Backup)", status: "online", load: 78 },
                { server: "db-01 (PostgreSQL)", status: "online", load: 42 },
                { server: "cache-01 (Redis)", status: "online", load: 28 },
                { server: "cdn-01 (CloudFront)", status: "online", load: 15 },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < 4 ? "1px solid var(--border)" : "none" }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: "0.85rem" }}>{s.server}</div>
                    <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>Load: {s.load}%</div>
                  </div>
                  <span className={`badge ${s.status === "online" ? "badge-green" : "badge-red"}`}>{s.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Database Logs */}
          <div className="card">
            <div className="section-head">
              <div className="section-title">Database & Application Logs</div>
              <button className="btn btn-ghost btn-sm">⬇ Export Logs</button>
            </div>
            <div style={{ background: "var(--bg)", borderRadius: 10, padding: 16, fontFamily: "monospace", fontSize: "0.78rem", maxHeight: 300, overflowY: "auto" }}>
              {logs.map((l, i) => (
                <div key={i} style={{ marginBottom: 8, display: "flex", gap: 12 }}>
                  <span style={{ color: "var(--muted)", flexShrink: 0 }}>{l.time}</span>
                  <span style={{ color: levelColor[l.level], flexShrink: 0, fontWeight: 700 }}>[{l.level}]</span>
                  <span style={{ color: "var(--text2)" }}>{l.msg}</span>
                </div>
              ))}
            </div>
          </div>
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
        </div>
      </div>
    </div>
  );
}