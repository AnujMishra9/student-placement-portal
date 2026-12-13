import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../../Layout.jsx";
import { api } from "../../api.js";
import { useApi } from "../../hooks.js";
import { Badge, DeadlineBadge, ProgressBar, Status, addDays, fmtDate, pct, todayISO, toast } from "../../ui.jsx";

export default function MentorStudent() {
  const { id } = useParams();
  const page = useApi("/api/mentor/students/" + id);

  const [fb, setFb] = useState({ type: "Advice", rating: "0", message: "" });
  const [task, setTask] = useState({ title: "", due: addDays(todayISO(), 7), note: "" });
  const [session, setSession] = useState({ date: addDays(todayISO(), 2), time: "17:00", note: "" });

  // one helper for all three forms: send, show a message, load the page again
  async function send(path, body, okMessage, done) {
    try {
      await api("/api/mentor/students/" + id + path, { method: "POST", body });
      toast(okMessage);
      if (done) done();
      page.reload();
    } catch (err) {
      toast(err.message);
    }
  }

  const d = page.data;

  return (
    <Layout role="mentor">
      <Status loading={page.loading && !d} error={page.error} />
      {page.error && <p><Link to="/mentor">Back to my students</Link></p>}

      {d && (
        <>
          <div className="crumbs"><Link to="/mentor">My students</Link> / {d.student.name}</div>
          <header className="page-header">
            <div>
              <h1>{d.student.name} <Badge tone={d.status.tone}>{d.status.label}</Badge></h1>
              <p>
                {d.company
                  ? d.company.name + " · " + d.overall.pct + "% complete · " + d.overdue + " overdue"
                  : d.student.email}
              </p>
            </div>
          </header>

          {!d.company && <p className="empty">{d.student.name} has not selected a target company yet.</p>}

          {d.company && (
            <>
              <section className="grid-2">
                <div className="card">
                  <h2>Progress by area</h2>
                  {d.areas.map((a) => (
                    <div className="skill-item" key={a.area}>
                      <div className="skill-header">
                        <span>{a.area} <Badge tone="blue">{a.level}</Badge></span>
                        <span>{a.solved} / {a.total}</span>
                      </div>
                      <ProgressBar value={pct(a.solved, a.total)} />
                    </div>
                  ))}
                </div>
                <div className="card">
                  <h2>Shared work</h2>
                  <ul className="list">
                    <li>Resume: {d.links.resume ? <a href={d.links.resume} target="_blank" rel="noopener noreferrer">Open resume</a> : <span className="muted">not shared yet</span>}</li>
                    <li>Project: {d.links.project ? <a href={d.links.project} target="_blank" rel="noopener noreferrer">Open project</a> : <span className="muted">not shared yet</span>}</li>
                    <li>Target date: {fmtDate(d.targetDate)}</li>
                    <li>Last active: {d.inactive === null ? "-" : d.inactive === 0 ? "today" : d.inactive + " days ago"}</li>
                  </ul>
                </div>
              </section>

              <section className="card section">
                <h2>Deadlines</h2>
                <p className="muted small" style={{ marginTop: -8 }}>Extend a deadline if the student needs more time.</p>
                <div className="table-wrap">
                  <table className="data">
                    <thead><tr><th>Topic</th><th>Due</th><th>Progress</th><th>Status</th><th>Extend</th></tr></thead>
                    <tbody>
                      {d.deadlines.map((x) => (
                        <tr key={x.topicId}>
                          <td>{x.topic} <span className="muted small">({x.area})</span></td>
                          <td>{fmtDate(x.due)}</td>
                          <td>{x.solved} / {x.total}</td>
                          <td><DeadlineBadge d={x} /></td>
                          <td>
                            {x.done ? "-" : (
                              <span className="actions">
                                {[3, 7].map((days) => (
                                  <button key={days} type="button" className="btn btn-outline btn-sm"
                                          onClick={() => send("/deadlines/" + x.topicId + "/extend", { days }, "Deadline extended")}>
                                    +{days} days
                                  </button>
                                ))}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          <section className="grid-2">
            <div className="card">
              <h2>Give feedback</h2>
              <form onSubmit={(e) => { e.preventDefault(); send("/feedback", fb, "Feedback sent", () => setFb({ ...fb, message: "" })); }}>
                <div className="form-row">
                  <div className="field"><label htmlFor="fType">Type</label>
                    <select id="fType" value={fb.type} onChange={(e) => setFb({ ...fb, type: e.target.value })}>
                      <option>Advice</option><option>Resume review</option><option>Project review</option>
                    </select></div>
                  <div className="field"><label htmlFor="fRating">Rating (optional)</label>
                    <select id="fRating" value={fb.rating} onChange={(e) => setFb({ ...fb, rating: e.target.value })}>
                      <option value="0">No rating</option>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
                    </select></div>
                </div>
                <div className="field"><label htmlFor="fText">Message</label>
                  <textarea id="fText" required placeholder="What should the student focus on?" value={fb.message}
                            onChange={(e) => setFb({ ...fb, message: e.target.value })} /></div>
                <button type="submit" className="btn btn-primary">Send feedback</button>
              </form>
            </div>

            <div className="card">
              <h2>Assign a custom task</h2>
              <form onSubmit={(e) => { e.preventDefault(); send("/tasks", task, "Task assigned", () => setTask({ ...task, title: "", note: "" })); }}>
                <div className="field"><label htmlFor="tTitle">Task</label>
                  <input type="text" id="tTitle" required placeholder="e.g. Build a portfolio page" value={task.title}
                         onChange={(e) => setTask({ ...task, title: e.target.value })} /></div>
                <div className="form-row">
                  <div className="field"><label htmlFor="tDue">Due date</label>
                    <input type="date" id="tDue" required min={todayISO()} value={task.due}
                           onChange={(e) => setTask({ ...task, due: e.target.value })} /></div>
                </div>
                <div className="field"><label htmlFor="tNote">Note (optional)</label>
                  <input type="text" id="tNote" placeholder="Any instructions" value={task.note}
                         onChange={(e) => setTask({ ...task, note: e.target.value })} /></div>
                <button type="submit" className="btn btn-primary">Assign task</button>
              </form>
            </div>
          </section>

          <section className="grid-2">
            <div className="card">
              <h2>Schedule a 1-on-1 session</h2>
              <form onSubmit={(e) => { e.preventDefault(); send("/sessions", session, "Session scheduled", () => setSession({ ...session, note: "" })); }}>
                <div className="form-row">
                  <div className="field"><label htmlFor="sDate">Date</label>
                    <input type="date" id="sDate" required min={todayISO()} value={session.date}
                           onChange={(e) => setSession({ ...session, date: e.target.value })} /></div>
                  <div className="field"><label htmlFor="sTime">Time</label>
                    <input type="time" id="sTime" required value={session.time}
                           onChange={(e) => setSession({ ...session, time: e.target.value })} /></div>
                </div>
                <div className="field"><label htmlFor="sNote">Agenda (optional)</label>
                  <input type="text" id="sNote" placeholder="e.g. Mock interview" value={session.note}
                         onChange={(e) => setSession({ ...session, note: e.target.value })} /></div>
                <button type="submit" className="btn btn-primary">Schedule session</button>
              </form>
            </div>

            <div className="card">
              <h2>Tasks given</h2>
              {d.tasks.length ? (
                <ul className="list">
                  {d.tasks.map((t) => (
                    <li key={t.id}>{t.title} <DeadlineBadge d={t} /><span className="meta">Due {fmtDate(t.due)}</span></li>
                  ))}
                </ul>
              ) : <p className="empty">No custom tasks yet.</p>}
            </div>
          </section>

          <section className="grid-2">
            <div className="card">
              <h2>Feedback history</h2>
              {d.feedback.length ? (
                <ul className="list">
                  {d.feedback.map((f) => (
                    <li key={f.id}>
                      <Badge tone="blue">{f.type}</Badge> {f.rating > 0 && <Badge tone="green">{f.rating} / 5</Badge>}
                      <div style={{ marginTop: 6 }}>{f.message}</div>
                      <span className="meta">{fmtDate(f.date)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="empty">No feedback given yet.</p>}
            </div>
            <div className="card">
              <h2>Sessions</h2>
              {d.sessions.length ? (
                <ul className="list">
                  {d.sessions.map((s) => (
                    <li key={s.id}>
                      <strong>{fmtDate(s.date)}, {s.time}</strong>{" "}
                      {s.date < todayISO() ? <Badge tone="grey">Past</Badge> : <Badge tone="blue">Upcoming</Badge>}
                      <span className="meta">{s.note}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="empty">No sessions yet.</p>}
            </div>
          </section>
        </>
      )}
    </Layout>
  );
}
