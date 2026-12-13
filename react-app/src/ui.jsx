// Small reusable pieces used by many pages
import React from "react";

export function fmtDate(iso) {
  if (!iso) return "";
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

export function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

export function pct(a, b) { return b ? Math.round((a * 100) / b) : 0; }

// tone: green | amber | red | grey | blue
export function Badge({ tone = "grey", children }) {
  return <span className={"badge badge-" + tone}>{children}</span>;
}

export function ProgressBar({ value }) {
  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100">
      <div className="progress-fill" style={{ width: value + "%" }} />
    </div>
  );
}

export function LevelBadge({ level }) {
  const tone = level === "Easy" ? "green" : level === "Medium" ? "amber" : "red";
  return <Badge tone={tone}>{level}</Badge>;
}

// d = { done, status, left }  (left = days left, negative when overdue)
export function DeadlineBadge({ d }) {
  if (d.done || d.status === "done") return <Badge tone="green">Done</Badge>;
  if (d.left < 0) return <Badge tone="red">Overdue by {-d.left} {d.left === -1 ? "day" : "days"}</Badge>;
  if (d.left === 0) return <Badge tone="amber">Due today</Badge>;
  if (d.left <= 3) return <Badge tone="amber">{d.left} {d.left === 1 ? "day" : "days"} left</Badge>;
  return <Badge tone="grey">{d.left} days left</Badge>;
}

// Shows "Loading..." or the error while a page waits for the server
export function Status({ loading, error }) {
  if (loading) return <p className="empty">Loading...</p>;
  if (error) return <div className="notice warn">{error}</div>;
  return null;
}

// Small message at the bottom right
export function toast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}
