import React, { useState } from "react";
import Layout from "../../Layout.jsx";
import { api } from "../../api.js";
import { useApi } from "../../hooks.js";
import { Badge, Status, toast } from "../../ui.jsx";

const NEW_ROW = () => ({ area: "", topic: "", required: 5 });

export default function AdminCompanies() {
  const page = useApi("/api/admin/companies");
  const bank = useApi("/api/admin/questions");   // to count the questions available per topic
  const tax = useApi("/api/admin/taxonomy");     // existing areas and topics for suggestions
  const [editing, setEditing] = useState(null);  // null, or { id, name, rows }
  const [error, setError] = useState("");

  const inBank = {};
  if (bank.data) bank.data.questions.forEach((q) => { inBank[q.topicId] = (inBank[q.topicId] || 0) + 1; });
  const areaNames = tax.data ? tax.data.areas.map((a) => a.area) : [];
  const topicNames = tax.data ? tax.data.areas.flatMap((a) => a.topics.map((t) => t.name)) : [];

  function startEdit(c) {
    const rows = [];
    c.areas.forEach((a) => a.topics.forEach((t) => rows.push({ area: a.area, topic: t.name, required: t.required })));
    setEditing({ id: c.id, name: c.name, rows });
    setError("");
    window.scrollTo(0, 0);
  }

  const setRow = (i, field, value) =>
    setEditing({ ...editing, rows: editing.rows.map((r, k) => (k === i ? { ...r, [field]: value } : r)) });

  function removeRow(i) {
    const rows = editing.rows.filter((_, k) => k !== i);
    setEditing({ ...editing, rows: rows.length ? rows : [NEW_ROW()] });
  }

  async function save(e) {
    e.preventDefault();
    setError("");
    const name = editing.name.trim();
    if (!name) return setError("Enter the company name.");
    const rows = editing.rows.map((r) => ({ area: r.area.trim(), topic: r.topic.trim(), required: Number(r.required) }));
    if (rows.some((r) => !r.area || !r.topic || !(r.required > 0))) return setError("Fill the area, topic and a question count (1 or more) in every row.");
    const seen = new Set();
    for (const r of rows) {
      if (seen.has(r.topic.toLowerCase())) return setError('Topic "' + r.topic + '" is repeated. Use each topic once.');
      seen.add(r.topic.toLowerCase());
    }
    try {
      const body = { name, requirements: rows };
      if (editing.id) await api("/api/admin/companies/" + editing.id, { method: "PUT", body });
      else await api("/api/admin/companies", { method: "POST", body });
      toast("Company saved");
      setEditing(null);
      page.reload(); tax.reload();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(c) {
    if (!window.confirm("Delete " + c.name + "?")) return;
    try {
      await api("/api/admin/companies/" + c.id, { method: "DELETE" });
      toast("Company deleted");
      page.reload();
    } catch (err) {
      toast(err.message);
    }
  }

  return (
    <Layout role="admin">
      <header className="page-header">
        <div>
          <h1>Companies</h1>
          <p>Each company's requirements decide the roadmap a student gets. No code change needed.</p>
        </div>
        {!editing && (
          <button type="button" className="btn btn-primary" onClick={() => { setEditing({ id: 0, name: "", rows: [NEW_ROW()] }); setError(""); }}>
            Add company
          </button>
        )}
      </header>

      <Status loading={page.loading && !page.data} error={page.error} />

      {editing && (
        <div className="card section" id="editor">
          <h2>{editing.id ? "Edit company" : "Add a company"}</h2>
          <form onSubmit={save}>
            <div className="field"><label htmlFor="cName">Company name</label>
              <input type="text" id="cName" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></div>
            <p className="label">Requirements</p>
            <p className="muted small" style={{ marginTop: -4 }}>One row per topic: which area it belongs to, the topic, and how many questions the student must solve.</p>
            <datalist id="areaList">{areaNames.map((a) => <option key={a} value={a} />)}</datalist>
            <datalist id="topicList">{topicNames.map((t) => <option key={t} value={t} />)}</datalist>
            {editing.rows.map((r, i) => (
              <div className="req-row" key={i}>
                <input type="text" list="areaList" placeholder="Area (e.g. DSA)" aria-label="Area" value={r.area} onChange={(e) => setRow(i, "area", e.target.value)} />
                <input type="text" list="topicList" placeholder="Topic (e.g. Arrays)" aria-label="Topic" value={r.topic} onChange={(e) => setRow(i, "topic", e.target.value)} />
                <input type="number" min="1" max="100" aria-label="Questions" value={r.required} onChange={(e) => setRow(i, "required", e.target.value)} />
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeRow(i)}>Remove</button>
              </div>
            ))}
            {error && <p style={{ color: "#B91C1C", fontSize: 14, margin: "8px 0" }}>{error}</p>}
            <div className="toolbar">
              <button type="button" className="btn btn-outline" onClick={() => setEditing({ ...editing, rows: [...editing.rows, NEW_ROW()] })}>Add topic row</button>
              <button type="submit" className="btn btn-primary">Save company</button>
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {page.data && page.data.companies.length === 0 && <p className="empty">No companies yet.</p>}
      {page.data && page.data.companies.map((c) => {
        const rows = [];
        c.areas.forEach((a) => a.topics.forEach((t) => rows.push({ ...t, area: a.area })));
        return (
          <div className="card section" key={c.id}>
            <div className="row-between" style={{ marginBottom: 12 }}>
              <div>
                <h2 style={{ margin: 0 }}>{c.name}</h2>
                <span className="muted small">{rows.length} topics · {rows.reduce((s, r) => s + r.required, 0)} questions required · {c.studentCount} student(s)</span>
              </div>
              <span className="actions" style={{ display: "flex", gap: 8 }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(c)}>Edit</button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => remove(c)}>Delete</button>
              </span>
            </div>
            <div className="table-wrap">
              <table className="data">
                <thead><tr><th>Area</th><th>Topic</th><th>Required</th><th>In bank</th></tr></thead>
                <tbody>
                  {rows.map((r) => {
                    const have = inBank[r.topicId] || 0;
                    return (
                      <tr key={r.topicId}>
                        <td>{r.area}</td><td>{r.name}</td><td>{r.required}</td>
                        <td>{have >= r.required ? have : <Badge tone="amber">{have} (add {r.required - have} more)</Badge>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </Layout>
  );
}
