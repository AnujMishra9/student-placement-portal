import React, { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { getToken, getUser, logout, LOGIN_URL, DASHBOARD_URL } from "./api.js";

// [label, link, isRealPageOutsideReact]
const NAV = {
  student: [
    ["Dashboard", DASHBOARD_URL, true],
    ["Roadmap", "/student/roadmap"],
    ["Practice", "/student/practice"],
    ["Deadlines", "/student/deadlines"],
    ["Mentor", "/student/mentor"]
  ],
  mentor: [
    ["Dashboard", "/mentor"]
  ],
  admin: [
    ["Dashboard", "/admin"],
    ["Users", "/admin/users"],
    ["Companies", "/admin/companies"],
    ["Question bank", "/admin/questions"],
    ["Announcements", "/admin/announcements"]
  ]
};

// Wraps every logged-in page: checks the login and shows the sidebar.
export default function Layout({ role, children }) {
  const user = getUser();
  const allowed = !!(getToken() && user && user.role === role);

  useEffect(() => {
    if (!allowed) window.location.href = LOGIN_URL;
  }, [allowed]);

  if (!allowed) return null;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="logo">PlacePrep</div>
        <nav className="menu">
          {NAV[role].map(([label, to, outside]) =>
            outside ? (
              <a key={label} href={to}>{label}</a>
            ) : (
              <NavLink key={label} to={to} end className={({ isActive }) => (isActive ? "active" : "")}>{label}</NavLink>
            )
          )}
        </nav>
        <div className="sidebar-user">
          <div className="who">{user.name}</div>
          <div className="role">{role}</div>
          <button type="button" className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
