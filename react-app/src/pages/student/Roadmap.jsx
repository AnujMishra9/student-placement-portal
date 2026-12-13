import React from "react";
import { Link, Navigate } from "react-router-dom";
import Layout from "../../Layout.jsx";
import { useApi } from "../../hooks.js";
import { Badge, ProgressBar, DeadlineBadge, Status, fmtDate, pct } from "../../ui.jsx";

export default function Roadmap() {
  const roadmap = useApi("/api/student/roadmap");
  const deadlines = useApi("/api/student/deadlines");

  if (roadmap.data && !roadmap.data.onboarded) return <Navigate to="/student/select-company" replace />;

  const rm = roadmap.data;
  const dueMap = {};
  if (deadlines.data) deadlines.data.topics.forEach((d) => { dueMap[d.topicId] = d; });

  return (
    <Layout role="student">
      <Status loading={roadmap.loading} error={roadmap.error} />
      {rm && (
        <>
          <header className="page-header">
            <div>
              <h1>Your roadmap for {rm.company.name}</h1>
              <p>{rm.overall.solved} of {rm.overall.total} questions done ({rm.overall.pct}%). Target date: {fmtDate(rm.targetDate)}.</p>
            </div>
            <Link className="btn btn-outline" to="/student/select-company">Change company or levels</Link>
          </header>

          {rm.areas.map((a) => (
            <div className="card section" key={a.areaId}>
              <div className="row-between" style={{ marginBottom: 12 }}>
                <h2 style={{ margin: 0 }}>{a.area} <Badge tone="blue">{a.level}</Badge></h2>
                <span className="muted small">{a.solved} / {a.total} done</span>
              </div>
              <ProgressBar value={pct(a.solved, a.total)} />
              <div className="table-wrap" style={{ marginTop: 12 }}>
                <table className="data">
                  <thead><tr><th>Topic</th><th>Progress</th><th>Deadline</th><th></th></tr></thead>
                  <tbody>
                    {a.topics.map((t) => {
                      const d = dueMap[t.topicId];
                      return (
                        <tr key={t.topicId}>
                          <td><strong>{t.name}</strong></td>
                          <td className="cell-bar">{t.solved} / {t.total}<ProgressBar value={pct(t.solved, t.total)} /></td>
                          <td>{d ? <>{fmtDate(d.due)}<br /><DeadlineBadge d={d} /></> : "-"}</td>
                          <td>
                            <Link className="btn btn-outline btn-sm" to={"/student/practice/" + t.topicId}>
                              {t.solved >= t.total && t.total > 0 ? "Review" : "Practice"}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </>
      )}
    </Layout>
  );
}
