import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import Layout from "../../Layout.jsx";
import { api } from "../../api.js";
import { useApi } from "../../hooks.js";
import { DeadlineBadge, LevelBadge, ProgressBar, Status, fmtDate, pct, toast } from "../../ui.jsx";

// /student/practice  -> opens the next unfinished topic
// /student/practice/5 -> opens topic 5
export default function Practice() {
  const { topicId } = useParams();
  const roadmap = useApi("/api/student/roadmap");

  if (roadmap.data && !roadmap.data.onboarded) return <Navigate to="/student/select-company" replace />;

  let content = <Status loading={roadmap.loading} error={roadmap.error} />;
  if (roadmap.data) {
    const all = roadmap.data.areas.flatMap((a) => a.topics);
    if (!all.length) {
      content = <p className="empty">Your roadmap has no topics yet. Ask the admin to add requirements for this company.</p>;
    } else if (!topicId) {
      const next = all.find((t) => t.solved < t.total) || all[0];
      return <Navigate to={"/student/practice/" + next.topicId} replace />;
    } else {
      content = <PracticeTopic key={topicId} topicId={topicId} areas={roadmap.data.areas} />;
    }
  }
  return <Layout role="student">{content}</Layout>;
}

function PracticeTopic({ topicId, areas }) {
  const navigate = useNavigate();
  const page = useApi("/api/student/practice/" + topicId);
  const deadlines = useApi("/api/student/deadlines");
  const [questions, setQuestions] = useState([]);
  const [solved, setSolved] = useState(0);
  const [note, setNote] = useState("");
  const [noteState, setNoteState] = useState("");
  const firstRender = useRef(true);

  // fill local state when the topic data arrives
  useEffect(() => {
    if (page.data) {
      setQuestions(page.data.questions);
      setSolved(page.data.topic.solved);
      setNote(page.data.note);
      firstRender.current = true;
    }
  }, [page.data]);

  // notes save automatically, 0.7 second after the student stops typing
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    setNoteState("Saving...");
    const timer = setTimeout(() => {
      api("/api/student/notes/" + topicId, { method: "PUT", body: { note } })
        .then(() => setNoteState("Saved"))
        .catch((e) => setNoteState(e.message));
    }, 700);
    return () => clearTimeout(timer);
  }, [note, topicId]);

  // The tick changes immediately; if the server says no, it is put back.
  async function toggle(q) {
    const now = !q.solved;
    setQuestions((list) => list.map((x) => (x.id === q.id ? { ...x, solved: now } : x)));
    setSolved((s) => s + (now ? 1 : -1));
    try {
      const res = await api("/api/student/progress/" + q.id + "/toggle", { method: "POST" });
      setSolved(res.topicSolved);
    } catch (e) {
      setQuestions((list) => list.map((x) => (x.id === q.id ? { ...x, solved: !now } : x)));
      setSolved((s) => s + (now ? -1 : 1));
      toast(e.message);
    }
  }

  if (page.loading || page.error) return <Status loading={page.loading} error={page.error} />;

  const { topic, resources } = page.data;
  const deadline = deadlines.data && deadlines.data.topics.find((d) => String(d.topicId) === String(topicId));

  return (
    <>
      <div className="crumbs"><Link to="/student/roadmap">Roadmap</Link> / {topic.area} / {topic.name}</div>
      <header className="page-header">
        <div>
          <h1>{topic.name}</h1>
          <p>{solved} / {topic.total} solved</p>
        </div>
        <div className="row-between" style={{ gap: 12 }}>
          {deadline && <><DeadlineBadge d={deadline} /><span className="muted small">Due {fmtDate(deadline.due)}</span></>}
          <label className="label" htmlFor="topicSelect" style={{ margin: 0 }}>Topic</label>
          <select id="topicSelect" style={{ width: "auto", minWidth: 200 }} value={topicId}
                  onChange={(e) => navigate("/student/practice/" + e.target.value)}>
            {areas.map((a) => (
              <optgroup key={a.areaId} label={a.area}>
                {a.topics.map((t) => <option key={t.topicId} value={t.topicId}>{t.name} ({t.solved}/{t.total})</option>)}
              </optgroup>
            ))}
          </select>
        </div>
      </header>

      <div style={{ marginBottom: 24 }}><ProgressBar value={pct(solved, topic.total)} /></div>

      <section className="grid-2">
        <div className="card">
          <h2>Questions</h2>
          {questions.length ? (
            <div className="table-wrap">
              <table className="data compact">
                <thead><tr><th>Done</th><th>Question</th><th>Level</th><th>Platform</th></tr></thead>
                <tbody>
                  {questions.map((q) => (
                    <tr key={q.id} className={q.solved ? "is-done" : ""}>
                      <td>
                        <input type="checkbox" className="check" checked={q.solved} onChange={() => toggle(q)}
                               aria-label={"Mark " + q.title + " as done"} />
                      </td>
                      <td className="q-title">
                        {q.link && q.link !== "#"
                          ? <a href={q.link} target="_blank" rel="noopener noreferrer">{q.title}</a>
                          : q.title}
                      </td>
                      <td><LevelBadge level={q.difficulty} /></td>
                      <td>{q.platform}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="empty">No questions in the bank for this topic yet.</p>}
        </div>

        <div className="stack">
          <div className="card">
            <h2>Resources</h2>
            {resources.length ? (
              <div className="link-list">
                {resources.map((r) => <a key={r.id} href={r.link} target="_blank" rel="noopener noreferrer">{r.title}</a>)}
              </div>
            ) : <p className="muted">No resources added yet.</p>}
          </div>
          <div className="card">
            <h2>My notes</h2>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} aria-label="Notes"
                      placeholder="Write what you learned in this topic..." />
            <p className="muted small" style={{ margin: "8px 0 0" }}>Notes save automatically. {noteState}</p>
          </div>
        </div>
      </section>
    </>
  );
}
