// src/admin/Reports.js
import React, { useState, useEffect, useCallback } from "react";
import { Sidebar, Topbar, StatCard } from "../components/Sidebar";

const API_BASE = "http://localhost:5000/api";
const MONTHS   = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export default function Reports() {
  const token = localStorage.getItem("token");
  const now   = new Date();

  const [month,   setMonth]   = useState(now.getMonth());
  const [year,    setYear]    = useState(now.getFullYear());
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch(`${API_BASE}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const users    = data.users || [];
        const students = users.filter(u => u.role === "student");
        const mentors  = users.filter(u => u.role === "mentor");

        // Current month
        const inMonth = (u, m, y) => {
          if (!u.createdAt) return false;
          const d = new Date(u.createdAt);
          return d.getMonth() === m && d.getFullYear() === y;
        };

        // Previous month
        const prevMonth = month === 0 ? 11 : month - 1;
        const prevYear  = month === 0 ? year - 1 : year;

        const currNew  = users.filter(u => inMonth(u, month, year)).length;
        const prevNew  = users.filter(u => inMonth(u, prevMonth, prevYear)).length;
        const chgPct   = prevNew > 0 ? (((currNew - prevNew) / prevNew) * 100).toFixed(1) : "0.0";

        const currStudents = students.filter(u => inMonth(u, month, year)).length;
        const prevStudents = students.filter(u => inMonth(u, prevMonth, prevYear)).length;

        const currMentors  = mentors.filter(u => inMonth(u, month, year)).length;
        const prevMentors  = mentors.filter(u => inMonth(u, prevMonth, prevYear)).length;

        const suspended = users.filter(u => u.status === "suspended").length;

        setStats({
          totalUsers:    users.length,
          totalStudents: students.length,
          totalMentors:  mentors.length,
          suspended,
          currNew,  prevNew,  chgPct,
          currStudents, prevStudents,
          currMentors,  prevMentors,
          activeUsers:   users.filter(u => u.status !== "suspended").length,
          recentUsers:   users.filter(u => inMonth(u, month, year)).slice(0, 5),
          tableData: [
            {
              m: "New Registrations",
              curr: currNew,
              prev: prevNew,
              chg:  `${chgPct >= 0 ? "+" : ""}${chgPct}%`,
              up:   Number(chgPct) >= 0,
            },
            {
              m: "New Students",
              curr: currStudents,
              prev: prevStudents,
              chg:  prevStudents > 0 ? `${(((currStudents - prevStudents) / prevStudents) * 100).toFixed(1)}%` : "N/A",
              up:   currStudents >= prevStudents,
            },
            {
              m: "New Mentors",
              curr: currMentors,
              prev: prevMentors,
              chg:  prevMentors > 0 ? `${(((currMentors - prevMentors) / prevMentors) * 100).toFixed(1)}%` : "N/A",
              up:   currMentors >= prevMentors,
            },
            {
              m: "Total Active Users",
              curr: users.filter(u => u.status !== "suspended").length,
              prev: "—",
              chg:  "—",
              up:   true,
            },
            {
              m: "Suspended Users",
              curr: suspended,
              prev: "—",
              chg:  "—",
              up:   suspended === 0,
            },
            {
              m: "Total Platform Users",
              curr: users.length,
              prev: users.length - currNew,
              chg:  currNew > 0 ? `+${currNew} this month` : "No new users",
              up:   currNew > 0,
            },
          ],
        });
      }
    } catch (err) {
      console.error("Reports error:", err.message);
    } finally {
      setLoading(false);
    }
  }, [token, month, year]);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  return (
    <div className="layout">
      <Sidebar role="admin" />
      <div className="main-content">
        <Topbar title="Monthly Reports" subtitle="Track platform growth and user engagement metrics." />
        <div className="page">

          {/* Stat Cards — real data */}
          <div className="stat-grid mb">
            <StatCard label="Total Users"     value={stats?.totalUsers    ?? "—"} sub="All time"          cls="blue"   />
            <StatCard label="Total Students"  value={stats?.totalStudents ?? "—"} sub="Registered"        cls="green"  />
            <StatCard label="Total Mentors"   value={stats?.totalMentors  ?? "—"} sub="Registered"        cls="purple" />
            <StatCard label="New This Month"  value={stats?.currNew       ?? "—"} sub={`${MONTHS[month]} ${year}`} cls="yellow" />
          </div>

          <div className="card">
            <div className="section-head">
              <div className="section-title">Detailed Report</div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <select className="form-select" style={{ width: 140 }} value={month} onChange={e => setMonth(Number(e.target.value))}>
                  {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
                </select>
                <select className="form-select" style={{ width: 90 }} value={year} onChange={e => setYear(Number(e.target.value))}>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <button className="btn btn-primary btn-sm" onClick={fetchStats}>Generate</button>
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>Generating report...</div>
            ) : stats ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Metric</th><th>This Month</th><th>Last Month</th><th>Change</th><th>Trend</th></tr>
                  </thead>
                  <tbody>
                    {stats.tableData.map((r, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 500 }}>{r.m}</td>
                        <td style={{ fontWeight: 700, fontFamily: "var(--font-head)" }}>{r.curr}</td>
                        <td style={{ color: "var(--muted)" }}>{r.prev}</td>
                        <td style={{ color: r.up ? "var(--accent3)" : "var(--danger)", fontWeight: 700 }}>{r.chg}</td>
                        <td style={{ fontSize: "1.1rem" }}>{r.chg === "—" ? "—" : r.up ? "↑" : "↓"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: 40, color: "var(--muted)" }}>
                Could not load report. Make sure backend is running.
              </div>
            )}

            {/* New users this month */}
            {stats?.recentUsers?.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <div className="section-title mb" style={{ marginBottom: 12 }}>
                  New Users in {MONTHS[month]} {year}
                </div>
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
                    <tbody>
                      {stats.recentUsers.map(u => (
                        <tr key={u._id}>
                          <td style={{ fontWeight: 600 }}>{u.name}</td>
                          <td style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{u.email}</td>
                          <td><span className={`badge ${u.role === "mentor" ? "badge-purple" : "badge-blue"}`}>{u.role}</span></td>
                          <td style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}