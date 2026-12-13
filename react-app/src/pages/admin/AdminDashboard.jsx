import React from "react";
import { Link } from "react-router-dom";
import Layout from "../../Layout.jsx";
import { useApi } from "../../hooks.js";
import { Badge, ProgressBar, Status, pct } from "../../ui.jsx";

export default function AdminDashboard() {
  const stats = useApi("/api/admin/stats");
  const mentors = useApi("/api/admin/users?role=mentor");

  const s = stats.data;
  const maxCount = s ? Math.max(1, ...s.studentsByCompany.map((r) => r.students)) : 1;

  return (
    <Layout role="admin">
      <header className="page-header">
        <div><h1>Admin dashboard</h1><p>Platform overview</p></div>
      </header>

      <Status loading={stats.loading && !s} error={stats.error} />

      {s && (
        <>
          {(s.pendingMentors > 0 || s.pendingSuggestions > 0 || s.unassignedStudents > 0) && (
            <div className="notice warn">
              {s.pendingMentors > 0 && <p><strong>{s.pendingMentors} mentor(s)</strong> waiting for approval. <Link to="/admin/users">Review users</Link></p>}
              {s.pendingSuggestions > 0 && <p><strong>{s.pendingSuggestions} question suggestion(s)</strong> from mentors. <Link to="/admin/questions">Review suggestions</Link></p>}
              {s.unassignedStudents > 0 && <p><strong>{s.unassignedStudents} student(s)</strong> have no mentor. <Link to="/admin/users">Assign mentors</Link></p>}
            </div>
          )}

          <section className="stats">
            <div className="stat-card"><p className="stat-label">Students</p><p className="stat-value">{s.students}</p><p className="stat-note">{s.atRisk} at risk</p></div>
            <div className="stat-card"><p className="stat-label">Mentors</p><p className="stat-value">{s.mentors}</p><p className="stat-note">{s.pendingMentors} pending approval</p></div>
            <div className="stat-card"><p className="stat-label">Average progress</p><p className="stat-value">{s.averageProgress}%</p><ProgressBar value={s.averageProgress} /></div>
            <div className="stat-card"><p className="stat-label">Question bank</p><p className="stat-value">{s.questions}</p><p className="stat-note">{s.companies} companies, {s.resources} resources</p></div>
          </section>

          <section className="grid-2">
            <div className="card">
              <h2>Students per target company</h2>
              {s.studentsByCompany.length === 0 && <p className="empty">No student has chosen a company yet.</p>}
              {s.studentsByCompany.map((r) => (
                <div className="bar-row" key={r.company}>
                  <div className="top"><span>{r.company}</span><span>{r.students}</span></div>
                  <ProgressBar value={pct(r.students, maxCount)} />
                </div>
              ))}
            </div>

            <div className="card">
              <h2>Mentor activity</h2>
              <div className="table-wrap">
                <table className="data compact">
                  <thead><tr><th>Mentor</th><th>Status</th><th>Students</th></tr></thead>
                  <tbody>
                    {mentors.data && mentors.data.users.map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.name}</strong></td>
                        <td><Badge tone={m.status === "active" ? "green" : m.status === "pending" ? "amber" : "red"}>{m.status}</Badge></td>
                        <td>{m.studentCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}
    </Layout>
  );
}
