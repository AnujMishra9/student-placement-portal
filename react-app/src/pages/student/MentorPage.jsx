import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../Layout.jsx";
import { api } from "../../api.js";
import { useApi } from "../../hooks.js";
import { Badge, DeadlineBadge, Status, fmtDate, toast } from "../../ui.jsx";

export default function MentorPage() {
  const page = useApi("/api/student/mentor");
  const [resume, setResume] = useState("");
  const [project, setProject] = useState("");

  useEffect(() => {
    if (page.data) { setResume(page.data.links.resume || ""); setProject(page.data.links.project || ""); }
  }, [page.data]);

  async function saveLinks(e) {
    e.preventDefault();
    try {
      await api("/api/student/links", { method: "PUT", body: { resume, project } });
      toast("Links saved");
    } catch (err) {
      toast(err.message);
    }
  }

  const d = page.data;
  const pending = d ? d.tasks.filter((t) => !t.done) : [];

  return (
    <Layout role="student">
      <header className="page-header">
        <div>
          <h1>My mentor</h1>
          {d && <p>{d.mentor ? d.mentor.name + " reviews your progress and gives you advice." : "A mentor has not been assigned to you yet. The admin will assign one soon."}</p>}
        </div>
      </header>

      <Status loading={page.loading} error={page.error} />

      {d && (
        <>
          <section className="grid-2">
            <div className="card">
              <h2>Feedback and advice</h2>
              {d.feedback.length ? (
                <ul className="list">
                  {d.feedback.map((f) => (
                    <li key={f.id}>
                      <Badge tone="blue">{f.type}</Badge> {f.rating > 0 && <Badge tone="green">{f.rating} / 5</Badge>}
                      <div style={{ marginTop: 6 }}>{f.message}</div>
                      <span className="meta">{f.mentorName}, {fmtDate(f.date)}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="empty">No feedback yet.</p>}
            </div>

            <div className="stack">
              <div className="card">
                <h2>Upcoming 1-on-1 sessions</h2>
                {d.sessions.length ? (
                  <ul className="list">
                    {d.sessions.map((s) => (
                      <li key={s.id}><strong>{fmtDate(s.date)}, {s.time}</strong><span className="meta">{s.note}</span></li>
                    ))}
                  </ul>
                ) : <p className="empty">No sessions scheduled.</p>}
              </div>
              <div className="card">
                <h2>Tasks from your mentor</h2>
                {pending.length ? (
                  <>
                    <ul className="list">
                      {pending.map((t) => (
                        <li key={t.id}>{t.title} <DeadlineBadge d={t} />{t.note && <span className="meta">{t.note}</span>}</li>
                      ))}
                    </ul>
                    <p style={{ margin: "12px 0 0" }}><Link to="/student/deadlines">Open deadlines to mark them done</Link></p>
                  </>
                ) : <p className="empty">No pending tasks.</p>}
              </div>
            </div>
          </section>

          <section className="card">
            <h2>Share your work for review</h2>
            <p className="muted small" style={{ marginTop: -8 }}>Paste the link to your resume and your best project. Your mentor can see these.</p>
            <form onSubmit={saveLinks}>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="resume">Resume link</label>
                  <input type="url" id="resume" placeholder="https://..." value={resume} onChange={(e) => setResume(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="project">Project link (GitHub)</label>
                  <input type="url" id="project" placeholder="https://github.com/..." value={project} onChange={(e) => setProject(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">Save links</button>
            </form>
          </section>
        </>
      )}
    </Layout>
  );
}
