import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import Layout from "../../Layout.jsx";
import { api } from "../../api.js";
import { useApi } from "../../hooks.js";
import { DeadlineBadge, ProgressBar, Status, fmtDate, pct, toast } from "../../ui.jsx";

export default function Deadlines() {
  const page = useApi("/api/student/deadlines");
  const [filter, setFilter] = useState("all"); // all | overdue | upcoming | done

  if (page.data && !page.data.onboarded) return <Navigate to="/student/select-company" replace />;

  // The tick changes immediately; if the server says no, the page is loaded again.
  async function toggleTask(id) {
    page.setData((cur) => ({ ...cur, tasks: cur.tasks.map((t) => (t.id === id ? { ...t, done: !t.done, status: t.done ? "upcoming" : "done" } : t)) }));
    try {
      await api("/api/student/tasks/" + id + "/toggle", { method: "POST" });
      page.reload();
    } catch (e) {
      toast(e.message);
      page.reload();
    }
  }

  let rows = [];
  if (page.data) {
    rows = [
      ...page.data.topics.map((d) => ({ ...d, kind: "Topic", title: d.topic })),
      ...page.data.tasks.map((t) => ({ ...t, kind: "Mentor task" }))
    ].sort((a, b) => a.due.localeCompare(b.due));
  }
  const overdueCount = rows.filter((r) => r.status === "overdue").length;
  const shown = rows.filter((r) => {
    if (filter === "overdue") return r.status === "overdue";
    if (filter === "upcoming") return r.status === "upcoming" || r.status === "soon";
    if (filter === "done") return r.status === "done";
    return true;
  });

  const Tab = ({ id, label }) => (
    <button type="button" className={"btn btn-sm " + (filter === id ? "btn-primary" : "btn-outline")} onClick={() => setFilter(id)}>
      {label}
    </button>
  );

  return (
    <Layout role="student">
      <header className="page-header">
        <div>
          <h1>Deadlines</h1>
          {page.data && <p>Finish your preparation by {fmtDate(page.data.targetDate)}.</p>}
        </div>
      </header>

      <Status loading={page.loading} error={page.error} />

      {page.data && (
        <>
          {overdueCount > 0 && (
            <div className="notice warn"><strong>{overdueCount} overdue.</strong> Finish these first so you do not fall behind.</div>
          )}
          <div className="card">
            <div className="toolbar">
              <Tab id="all" label={"All (" + rows.length + ")"} />
              <Tab id="overdue" label={"Overdue (" + overdueCount + ")"} />
              <Tab id="upcoming" label="Upcoming" />
              <Tab id="done" label="Done" />
            </div>
            {shown.length ? (
              <div className="table-wrap">
                <table className="data">
                  <thead><tr><th>Task</th><th>Type</th><th>Due</th><th>Progress</th><th>Status</th></tr></thead>
                  <tbody>
                    {shown.map((r) => (
                      <tr key={r.kind + (r.topicId || r.id)}>
                        <td>
                          {r.kind === "Topic" ? (
                            <><Link to={"/student/practice/" + r.topicId}>{r.title}</Link> <span className="muted small">({r.area})</span></>
                          ) : (
                            <>{r.title}{r.note && <span className="muted small" style={{ display: "block" }}>{r.note}</span>}</>
                          )}
                        </td>
                        <td>{r.kind}</td>
                        <td>{fmtDate(r.due)}</td>
                        <td className="cell-bar">
                          {r.kind === "Topic" ? (
                            <>{r.solved} / {r.total}<ProgressBar value={pct(r.solved, r.total)} /></>
                          ) : (
                            <label><input type="checkbox" className="check" checked={r.done} onChange={() => toggleTask(r.id)} /> Mark done</label>
                          )}
                        </td>
                        <td><DeadlineBadge d={r} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="empty">Nothing here.</p>}
          </div>
        </>
      )}
    </Layout>
  );
}
