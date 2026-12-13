import React, { useState } from "react";
import Layout from "../../Layout.jsx";
import { api } from "../../api.js";
import { useApi } from "../../hooks.js";
import { Badge, Status, fmtDate, toast } from "../../ui.jsx";

const LABEL = { all: "Everyone", student: "Students", mentor: "Mentors" };

export default function AdminAnnouncements() {
  const page = useApi("/api/admin/announcements");
  const [form, setForm] = useState({ title: "", body: "", audience: "all" });

  async function publish(e) {
    e.preventDefault();
    try {
      await api("/api/admin/announcements", { method: "POST", body: form });
      toast("Announcement published");
      setForm({ title: "", body: "", audience: "all" });
      page.reload();
    } catch (err) {
      toast(err.message);
    }
  }

  async function remove(id) {
    try {
      await api("/api/admin/announcements/" + id, { method: "DELETE" });
      toast("Announcement deleted");
      page.reload();
    } catch (err) {
      toast(err.message);
    }
  }

  const list = page.data ? page.data.announcements : [];

  return (
    <Layout role="admin">
      <header className="page-header">
        <div>
          <h1>Announcements</h1>
          <p>Messages appear at the top of the dashboard of the chosen audience.</p>
        </div>
      </header>

      <Status loading={page.loading && !page.data} error={page.error} />

      <section className="grid-2">
        <div className="card">
          <h2>New announcement</h2>
          <form onSubmit={publish}>
            <div className="field"><label htmlFor="aTitle">Title</label>
              <input type="text" id="aTitle" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="field"><label htmlFor="aBody">Message</label>
              <textarea id="aBody" required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></div>
            <div className="field"><label htmlFor="aAudience">Send to</label>
              <select id="aAudience" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
                <option value="all">Everyone</option><option value="student">Students only</option><option value="mentor">Mentors only</option>
              </select></div>
            <button type="submit" className="btn btn-primary">Publish</button>
          </form>
        </div>

        <div className="card">
          <h2>Published ({list.length})</h2>
          {list.length ? (
            <ul className="list">
              {list.map((a) => (
                <li key={a.id}>
                  <div className="row-between"><strong>{a.title}</strong><Badge tone="blue">{LABEL[a.audience]}</Badge></div>
                  <div style={{ marginTop: 4 }}>{a.body}</div>
                  <span className="meta">{fmtDate(a.date)}</span>
                  <button type="button" className="btn btn-danger btn-sm" style={{ marginTop: 8 }} onClick={() => remove(a.id)}>Delete</button>
                </li>
              ))}
            </ul>
          ) : <p className="empty">No announcements yet.</p>}
        </div>
      </section>
    </Layout>
  );
}
