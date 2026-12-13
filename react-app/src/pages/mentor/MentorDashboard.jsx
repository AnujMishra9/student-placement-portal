import React, { useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../Layout.jsx";
import { api, getUser } from "../../api.js";
import { useApi } from "../../hooks.js";
import { Badge, ProgressBar, Status, fmtDate, toast } from "../../ui.jsx";

const EMPTY = { area: "", topic: "", title: "", difficulty: "Easy", platform: "", link: "" };

export default function MentorDashboard() {
  const page = useApi("/api/mentor/students");
  const news = useApi("/api/announcements");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | risk | push | ok
  const [form, setForm] = useState(EMPTY);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function suggest(e) {
    e.preventDefault();
    try {
      await api("/api/mentor/suggestions", { method: "POST", body: form });
      setForm(EMPTY);
      toast("Suggestion sent to the admin");
    } catch (err) {
      toast(err.message);
    }
  }

  const d = page.data;
  const shown = d
    ? d.students.filter((s) => {
        const text = (s.name + " " + s.email).toLowerCase();
        if (search && !text.includes(search.toLowerCase())) return false;
        if (filter === "risk") return s.status.tone === "red";
        if (filter === "push") return s.status.tone === "amber";
        if (filter === "ok") return s.status.tone === "green";
        return true;
      })
    : [];

  return (
    <Layout role="mentor">
      <header className="page-header">
        <div>
          <h1>Hi, {getUser().name}</h1>
          <p>Review your students, give advice and keep them on track.</p>
        </div>
      </header>

      <Status loading={page.loading && !d} error={page.error} />

      {news.data && news.data.announcements.length > 0 && (
        <div className="notice">
          {news.data.announcements.slice(0, 2).map((a) => (
            <p key={a.id}><strong>{a.title}</strong> &nbsp;{a.body}</p>
          ))}
        </div>
      )}

      {d && (
        <>
          <section className="stats">
            <div className="stat-card"><p className="stat-label">My students</p><p className="stat-value">{d.stats.students}</p></div>
            <div className="stat-card">
              <p className="stat-label">At risk</p><p className="stat-value">{d.stats.atRisk}</p>
              <p className="stat-note">overdue deadlines or inactive for 7+ days</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Average progress</p><p className="stat-value">{d.stats.averageProgress}%</p>
              <ProgressBar value={d.stats.averageProgress} />
            </div>
          </section>

          <section className="card section">
            <h2>My students</h2>
            <div className="toolbar">
              <div className="grow">
                <input type="search" placeholder="Search by name or email" aria-label="Search students" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div>
                <select aria-label="Status" value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="all">All students</option>
                  <option value="risk">At risk</option>
                  <option value="push">Needs a push</option>
                  <option value="ok">On track</option>
                </select>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Student</th><th>Company</th><th>Progress</th><th>Last active</th><th>Overdue</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {shown.length === 0 && <tr><td colSpan="7" className="empty">No students match.</td></tr>}
                  {shown.map((s) => (
                    <tr key={s.id}>
                      <td><strong>{s.name}</strong><span className="muted small" style={{ display: "block" }}>{s.email}</span></td>
                      <td>{s.company || "-"}</td>
                      <td className="cell-bar">{s.pct}%<ProgressBar value={s.pct} /></td>
                      <td>{s.inactive === null ? "-" : s.inactive === 0 ? "Today" : s.inactive + " d ago"}</td>
                      <td>{s.overdue}</td>
                      <td><Badge tone={s.status.tone}>{s.status.label}</Badge></td>
                      <td><Link className="btn btn-outline btn-sm" to={"/mentor/students/" + s.id}>Open</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid-2">
            <div className="card">
              <h2>Upcoming sessions</h2>
              {d.sessions.length ? (
                <ul className="list">
                  {d.sessions.map((s) => (
                    <li key={s.id}>
                      <strong>{fmtDate(s.date)}, {s.time}</strong> with {s.studentName}
                      <span className="meta">{s.note}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="empty">No sessions scheduled. Open a student to schedule one.</p>}
            </div>

            <div className="card">
              <h2>Suggest a question for the bank</h2>
              <p className="muted small" style={{ marginTop: -8 }}>The admin will review and approve it.</p>
              <form onSubmit={suggest}>
                <div className="form-row">
                  <div className="field"><label htmlFor="sArea">Area</label>
                    <input type="text" id="sArea" required placeholder="e.g. DSA" value={form.area} onChange={set("area")} /></div>
                  <div className="field"><label htmlFor="sTopic">Topic</label>
                    <input type="text" id="sTopic" required placeholder="e.g. Arrays" value={form.topic} onChange={set("topic")} /></div>
                </div>
                <div className="field"><label htmlFor="sTitle">Question title</label>
                  <input type="text" id="sTitle" required placeholder="e.g. Rotate Array" value={form.title} onChange={set("title")} /></div>
                <div className="form-row">
                  <div className="field"><label htmlFor="sLevel">Difficulty</label>
                    <select id="sLevel" value={form.difficulty} onChange={set("difficulty")}>
                      <option>Easy</option><option>Medium</option><option>Hard</option>
                    </select></div>
                  <div className="field"><label htmlFor="sPlatform">Platform</label>
                    <input type="text" id="sPlatform" placeholder="e.g. LeetCode" value={form.platform} onChange={set("platform")} /></div>
                </div>
                <div className="field"><label htmlFor="sLink">Link (optional)</label>
                  <input type="url" id="sLink" placeholder="https://..." value={form.link} onChange={set("link")} /></div>
                <button type="submit" className="btn btn-primary">Send suggestion</button>
              </form>
            </div>
          </section>
        </>
      )}
    </Layout>
  );
}
