// src/components/Sidebar.js
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" style={{ width: 17, height: 17, flexShrink: 0 }}>
    <path d={d} />
  </svg>
);

const icons = {
  dashboard: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z",
  users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  book: "M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5A2.5 2.5 0 004 17V5a2 2 0 012-2h14v14H6.5",
  chart: "M18 20V10M12 20V4M6 20v-6",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6z",
  bell: "M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0",
  calendar: "M3 4h18v18H3zM16 2v4M8 2v4M3 10h18",
  chat: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z",
  map: "M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  database: "M12 2C6.48 2 2 4.24 2 7s4.48 5 10 5 10-2.24 10-5-4.48-5-10-5zM2 7v5c0 2.76 4.48 5 10 5s10-2.24 10-5V7",
  upload: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
  video: "M23 7l-7 5 7 5V7zM1 5h15v14H1z",
  brain: "M9.5 2A2.5 2.5 0 017 4.5v1A2.5 2.5 0 014.5 8H4a2 2 0 00-2 2v4a2 2 0 002 2h.5A2.5 2.5 0 017 18.5v1a2.5 2.5 0 002.5 2.5h5a2.5 2.5 0 002.5-2.5v-1a2.5 2.5 0 012.5-2.5H20a2 2 0 002-2v-4a2 2 0 00-2-2h-.5A2.5 2.5 0 0117 5.5v-1A2.5 2.5 0 0014.5 2z",
  bookmark: "M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z",
  logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
  check: "M20 6L9 17l-5-5",
  clock: "M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2",
  user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z",
};

const adminNav = [
  { label: "Dashboard",        path: "/admin",                icon: "dashboard", exact: true },
  { label: "Mentor Approval",  path: "/admin/mentor-approval",icon: "star",      badge: "5", badgeType: "warn" },
  { label: "Manage Mentors",   path: "/admin/mentors",        icon: "users" },
  { label: "Manage Users",     path: "/admin/users",          icon: "user" },
  { label: "Career Categories",path: "/admin/categories",     icon: "book" },
  { label: "Monthly Reports",  path: "/admin/reports",        icon: "chart" },
  { label: "Blog Manager",     path: "/admin/blog",           icon: "bookmark" },
  { label: "Quiz Config",      path: "/admin/quiz-config",    icon: "brain" },
  { label: "System Health",    path: "/admin/health",         icon: "shield" },
];

const studentNav = [
  { label: "Dashboard",       path: "/student",               icon: "dashboard", exact: true },
  { label: "Career Roadmap",  path: "/student/roadmap",       icon: "map" },
  { label: "Career Tracker",  path: "/student/tracker",       icon: "check" },
  { label: "Assessment Quiz", path: "/student/quiz",          icon: "brain" },
  { label: "Find Mentors",    path: "/student/mentors",       icon: "search" },
  { label: "My Bookings",     path: "/student/bookings",      icon: "calendar" },
  { label: "AI Chatbot",      path: "/student/chatbot",       icon: "chat" },
  { label: "Notifications",   path: "/student/notifications", icon: "bell", badge: "3", badgeType: "blue" },
];

const mentorNav = [
  { label: "Dashboard",          path: "/mentor",                  icon: "dashboard", exact: true },
  { label: "Session Requests",   path: "/mentor/requests",         icon: "clock",  badge: "4", badgeType: "warn" },
  { label: "Approved Sessions",  path: "/mentor/sessions",         icon: "video" },
  { label: "Update Availability",path: "/mentor/availability",     icon: "calendar" },
  { label: "Chat Module",        path: "/mentor/chat",             icon: "chat",   badge: "2", badgeType: "blue" },
  { label: "Resource Upload",    path: "/mentor/resources",        icon: "upload" },
  { label: "My Ratings",         path: "/mentor/ratings",          icon: "star" },
  { label: "Student Results",    path: "/mentor/student-results",  icon: "chart" },
  { label: "AI Assistant",       path: "/mentor/ai-assistant",     icon: "brain" },
];

export function Sidebar({ role }) {
  const navigate  = useNavigate();
  const navItems  = role === "admin" ? adminNav : role === "student" ? studentNav : mentorNav;
  const colors    = { admin: "#ef4444", student: "#00d4ff", mentor: "#7c3aed" };
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        CareerBridge
        <span>AI Career Guidance</span>
      </div>

      {/* Role indicator */}
      <div style={{ margin: "0 14px 16px", padding: "8px 12px", borderRadius: 10, background: `${colors[role]}15`, border: `1px solid ${colors[role]}30`, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: colors[role], flexShrink: 0 }} />
        <span style={{ fontSize: "0.78rem", color: colors[role], fontWeight: 600 }}>{roleLabel} Portal</span>
      </div>

      <div className="sidebar-section">Navigation</div>

      {navItems.map((n) => (
        <NavLink
          key={n.path}
          to={n.path}
          end={n.exact}
          className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
        >
          <Icon d={icons[n.icon]} />
          {n.label}
          {n.badge && <span className={`nav-badge ${n.badgeType}`}>{n.badge}</span>}
        </NavLink>
      ))}

      {/* ── Bottom: Logout only — no Switch Role for admin/mentor ── */}
      <div style={{ marginTop: "auto", padding: "16px 10px 20px" }}>
        <button
          onClick={handleLogout}
          style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "10px 16px", background: "transparent", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, color: "var(--danger)", fontSize: "0.82rem", cursor: "pointer", fontFamily: "var(--font-body)", transition: "background 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        >
          <Icon d={icons.logout} /> Logout
        </button>
      </div>
    </aside>
  );
}

export function Topbar({ title, subtitle }) {
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const initials = user.name
    ? user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <div className="topbar">
      <div>
        <div className="topbar-title">{title}</div>
        {subtitle && <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 1 }}>{subtitle}</div>}
      </div>
      <div className="topbar-right">
        <div style={{ position: "relative", cursor: "pointer" }}>
          <Icon d={icons.bell} />
          <div style={{ width: 7, height: 7, background: "var(--accent)", borderRadius: "50%", position: "absolute", top: -2, right: -2 }} />
        </div>
        {/* Show real user initials */}
        <div
          className="avatar-circle avatar-sm"
          style={{ background: "linear-gradient(135deg,var(--accent),var(--accent2))", color: "var(--bg)", cursor: "pointer" }}
          title={user.name || "User"}
        >
          {initials}
        </div>
      </div>
    </div>
  );
}

export function StatCard({ label, value, sub, cls = "blue" }) {
  return (
    <div className={`stat-card ${cls}`}>
      <div className="stat-label">{label}</div>
      <div className={`stat-value ${cls}`}>{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

export function SectionHead({ title, action, actionLabel = "View All", onAction }) {
  return (
    <div className="section-head">
      <div className="section-title">{title}</div>
      {action && <button className="btn btn-ghost btn-sm" onClick={onAction}>{actionLabel}</button>}
    </div>
  );
}

export { Icon, icons };
export default Sidebar;