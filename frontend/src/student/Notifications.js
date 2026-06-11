// src/student/Notifications.js
import React, { useState, useEffect } from "react";
import { Sidebar, Topbar } from "../components/Sidebar";
import { useNavigate } from "react-router-dom";

const typeIcon  = { session: "📅", message: "💬", quiz: "🎯", blog: "📰", welcome: "👋", booking: "✅" };
const typeBadge = { session: "badge-blue", message: "badge-purple", quiz: "badge-green", blog: "badge-yellow", welcome: "badge-green", booking: "badge-blue" };

function buildNotifications(user) {
  const bookings = JSON.parse(localStorage.getItem("myBookings")    || "[]");
  const quizDone = localStorage.getItem("quizCompleted") === "true";
  const list     = [];
  let id = 1;

  list.push({
    id: id++, type: "welcome",
    msg:  `Welcome to CareerBridge, ${user.name || "there"}! 🎉 Complete your profile to get started.`,
    time: "Just now", read: false,
  });

  bookings.slice(0, 5).forEach(b => {
    list.push({
      id: id++, type: "booking",
      msg:  `Your session with ${b.mentorName} on ${b.date} at ${b.time} is ${b.status}.`,
      time: b.bookedAt ? timeAgo(new Date(b.bookedAt)) : "Recently",
      read: false, path: "/student/bookings",
    });
  });

  list.push({
    id: id++, type: "quiz",
    msg:  quizDone
      ? "Your career assessment quiz results are ready! View your top career matches."
      : "Take the Career Assessment Quiz to get personalized career recommendations!",
    time: quizDone ? "Recently" : "Pending",
    read: false, path: "/student/quiz",
  });

  if (user.interests) {
    list.push({
      id: id++, type: "blog",
      msg:  `Your personalized roadmap for "${user.interests}" is ready. Start learning today!`,
      time: "Today", read: false, path: "/student/roadmap",
    });
  }

  list.push({
    id: id++, type: "message",
    msg:  "Tip: Complete your profile to get better mentor recommendations and roadmaps.",
    time: "1 day ago", read: true, path: "/student",
  });

  return list;
}

function timeAgo(date) {
  const s = Math.floor((new Date() - date) / 1000);
  if (s < 60)    return "Just now";
  if (s < 3600)  return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hrs ago`;
  return `${Math.floor(s / 86400)} days ago`;
}

export default function Notifications() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "{}");
  const [notifs, setNotifs] = useState([]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const existing = JSON.parse(localStorage.getItem("notifications") || "null");
    if (existing) {
      setNotifs(existing);
    } else {
      const generated = buildNotifications(user);
      localStorage.setItem("notifications", JSON.stringify(generated));
      setNotifs(generated);
    }
  }, []); // intentionally runs once on mount

  const save = (updated) => {
    setNotifs(updated);
    localStorage.setItem("notifications", JSON.stringify(updated));
  };

  const markRead    = (id) => save(notifs.map(n => n.id === id ? { ...n, read: true } : n));
  const markAll     = ()   => save(notifs.map(n => ({ ...n, read: true })));
  const deleteNotif = (id) => save(notifs.filter(n => n.id !== id));
  const unread      = notifs.filter(n => !n.read).length;

  return (
    <div className="layout">
      <Sidebar role="student" />
      <div className="main-content">
        <Topbar title="Notifications" subtitle={`${unread} unread notification${unread !== 1 ? "s" : ""}`} />
        <div className="page">

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <span className="badge badge-blue">{unread} Unread</span>
              <span className="badge badge-purple">{notifs.length} Total</span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={markAll} disabled={unread === 0}>✓ Mark all read</button>
          </div>

          {notifs.length === 0 ? (
            <div className="card" style={{ textAlign: "center", padding: 48 }}>
              <div style={{ fontSize: "3rem", marginBottom: 12 }}>🔔</div>
              <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, marginBottom: 8 }}>All caught up!</div>
              <div style={{ color: "var(--muted)" }}>No notifications yet.</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {notifs.map(n => (
                <div
                  key={n.id} className="card"
                  style={{ display: "flex", gap: 14, alignItems: "flex-start", opacity: n.read ? 0.65 : 1, borderLeft: !n.read ? "3px solid var(--accent)" : "1px solid var(--border)", cursor: n.path ? "pointer" : "default" }}
                  onClick={() => { if (n.path) { markRead(n.id); navigate(n.path); } }}
                >
                  <div style={{ fontSize: "1.4rem", flexShrink: 0 }}>{typeIcon[n.type] || "🔔"}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "0.86rem", marginBottom: 4, fontWeight: n.read ? 400 : 500 }}>{n.msg}</div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span className={`badge ${typeBadge[n.type] || "badge-blue"}`} style={{ textTransform: "capitalize" }}>{n.type}</span>
                      <span style={{ fontSize: "0.72rem", color: "var(--muted)" }}>{n.time}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
                    {!n.read && <button className="btn btn-ghost btn-sm" onClick={() => markRead(n.id)}>Mark read</button>}
                    <button className="btn btn-danger btn-sm" onClick={() => deleteNotif(n.id)}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}