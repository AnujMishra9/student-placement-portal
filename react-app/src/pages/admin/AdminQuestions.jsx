import React, { useState } from "react";
import Layout from "../../Layout.jsx";
import { api } from "../../api.js";
import { useApi } from "../../hooks.js";
import { LevelBadge, Status, toast } from "../../ui.jsx";

const EMPTY_Q = { area: "", topic: "", title: "", difficulty: "Easy", platform: "", link: "" };
const EMPTY_R = { topicId: "", title: "", type: "Video", link: "" };

export default function AdminQuestions() {
  const qs = useApi("/api/admin/questions");
  const sug = useApi("/api/admin/suggestions");
  const res = useApi("/api/admin/resources");
  const tax = useApi("/api/admin/taxonomy");

  const [q, setQ] = useState(EMPTY_Q);
  const [r, setR] = useState(EMPTY_R);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("all");

  const areas = tax.data ? tax.data.areas : [];
  const allTopics = areas.flatMap((a) => a.topics.map((t) => ({ ...t, area: a.area })));

  // run an admin action, show a message, then load the data again
  async function run(path, options, okMessage, after) {
    try {
      await api(path, options);
      toast(okMessage);
      if (after) after();
      qs.reload(); sug.reload(); res.reload(); tax.reload();
    } catch (err) {
      toast(err.message);
    }
  }

  function addResource(e) {
    e.preventDefault();
    const t = allTopics.find((x) => String(x.topicId) === String(r.topicId));
    if (!t) return toast("Choose a topic.");
    run("/api/admin/resources", { method: "POST", body: { area: t.area, topic: t.name, title: r.title, type: r.type, link: r.link } },
        "Resource added", () => setR(EMPTY_R));
  }

  const questions = qs.data ? qs.data.questions : [];
  const shown = questions.filter((x) => {
    if (area !== "all" && x.area !== area) return false;
    return !search || (x.title + " " + x.topic).toLowerCase().includes(search.toLowerCase());
  });
  const pending = sug.data ? sug.data.suggestions : [];

  return (
    <Layout role="admin">
      <header className="page-header">
        <div>
          <h1>Question bank</h1>
          <p>{questions.length} questions and {res.data ? res.data.resources.length : 0} resources.</p>
        </div>
      </header>

      <Status loading={qs.loading && !qs.data} error={qs.error} />

      {pending.length > 0 && (
        <section className="card section">
          <h2>Mentor suggestions ({pending.length})</h2>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Question</th><th>Area / Topic</th><th>Level</th><th>Suggested by</th><th></th></tr></thead>
              <tbody>
                {pending.map((s) => (
                  <tr key={s.id}>
                    <td>{s.title}</td><td>{s.area} / {s.topic}</td><td><LevelBadge level={s.difficulty} /></td><td>{s.mentorName}</td>
                    <td>
                      <span className="actions">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => run("/api/admin/suggestions/" + s.id + "/approve", { method: "POST" }, "Question added to the bank")}>Approve</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => run("/api/admin/suggestions/" + s.id + "/reject", { method: "POST" }, "Suggestion rejected")}>Reject</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="grid-2">
        <div className="card">
          <h2>Add a question</h2>
          <datalist id="areaList">{areas.map((a) => <option key={a.areaId} value={a.area} />)}</datalist>
          <datalist id="topicList">{allTopics.map((t) => <option key={t.topicId} value={t.name} />)}</datalist>
          <form onSubmit={(e) => { e.preventDefault(); run("/api/admin/questions", { method: "POST", body: q }, "Question added", () => setQ(EMPTY_Q)); }}>
            <div className="form-row">
              <div className="field"><label htmlFor="qArea">Area</label>
                <input type="text" id="qArea" list="areaList" required placeholder="e.g. DSA" value={q.area} onChange={(e) => setQ({ ...q, area: e.target.value })} /></div>
              <div className="field"><label htmlFor="qTopic">Topic</label>
                <input type="text" id="qTopic" list="topicList" required placeholder="e.g. Arrays" value={q.topic} onChange={(e) => setQ({ ...q, topic: e.target.value })} /></div>
            </div>
            <div className="field"><label htmlFor="qTitle">Question title</label>
              <input type="text" id="qTitle" required value={q.title} onChange={(e) => setQ({ ...q, title: e.target.value })} /></div>
            <div className="form-row">
              <div className="field"><label htmlFor="qLevel">Difficulty</label>
                <select id="qLevel" value={q.difficulty} onChange={(e) => setQ({ ...q, difficulty: e.target.value })}>
                  <option>Easy</option><option>Medium</option><option>Hard</option></select></div>
              <div className="field"><label htmlFor="qPlatform">Platform</label>
                <input type="text" id="qPlatform" placeholder="e.g. LeetCode" value={q.platform} onChange={(e) => setQ({ ...q, platform: e.target.value })} /></div>
            </div>
            <div className="field"><label htmlFor="qLink">Link (optional)</label>
              <input type="url" id="qLink" placeholder="https://..." value={q.link} onChange={(e) => setQ({ ...q, link: e.target.value })} /></div>
            <button type="submit" className="btn btn-primary">Add question</button>
          </form>
        </div>

        <div className="card">
          <h2>Add a resource</h2>
          <form onSubmit={addResource}>
            <div className="field"><label htmlFor="rTopic">Topic</label>
              <select id="rTopic" required value={r.topicId} onChange={(e) => setR({ ...r, topicId: e.target.value })}>
                <option value="">Choose a topic</option>
                {areas.map((a) => (
                  <optgroup key={a.areaId} label={a.area}>
                    {a.topics.map((t) => <option key={t.topicId} value={t.topicId}>{t.name}</option>)}
                  </optgroup>
                ))}
              </select></div>
            <div className="field"><label htmlFor="rTitle">Title</label>
              <input type="text" id="rTitle" required placeholder="e.g. Arrays crash course" value={r.title} onChange={(e) => setR({ ...r, title: e.target.value })} /></div>
            <div className="form-row">
              <div className="field"><label htmlFor="rType">Type</label>
                <select id="rType" value={r.type} onChange={(e) => setR({ ...r, type: e.target.value })}>
                  <option>Video</option><option>Article</option><option>Notes</option><option>Course</option></select></div>
              <div className="field"><label htmlFor="rLink">Link</label>
                <input type="url" id="rLink" required placeholder="https://..." value={r.link} onChange={(e) => setR({ ...r, link: e.target.value })} /></div>
            </div>
            <button type="submit" className="btn btn-primary">Add resource</button>
          </form>
        </div>
      </section>

      <section className="card">
        <h2>All questions</h2>
        <div className="toolbar">
          <div className="grow">
            <input type="search" placeholder="Search by title or topic" aria-label="Search questions" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div>
            <select aria-label="Area" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="all">All areas</option>
              {areas.map((a) => <option key={a.areaId} value={a.area}>{a.area}</option>)}
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data" style={{ minWidth: 680 }}>
            <thead><tr><th>Question</th><th>Area</th><th>Topic</th><th>Level</th><th>Platform</th><th></th></tr></thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan="6" className="empty">No questions match.</td></tr>}
              {shown.map((x) => (
                <tr key={x.id}>
                  <td>{x.title}</td><td>{x.area}</td><td>{x.topic}</td><td><LevelBadge level={x.difficulty} /></td><td>{x.platform}</td>
                  <td><button type="button" className="btn btn-danger btn-sm"
                              onClick={() => { if (window.confirm("Delete this question?")) run("/api/admin/questions/" + x.id, { method: "DELETE" }, "Question deleted"); }}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {questions.length >= 500 && <p className="muted small">Showing the first 500 questions. Use the search to find others.</p>}
      </section>
    </Layout>
  );
}
