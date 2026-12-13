import React, { useEffect, useState } from "react";
import Layout from "../../Layout.jsx";
import { api, getUser, DASHBOARD_URL } from "../../api.js";
import { useApi } from "../../hooks.js";
import { Status, addDays, todayISO } from "../../ui.jsx";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function SelectCompany() {
  const companies = useApi("/api/student/companies");
  const profile = useApi("/api/student/profile");

  const [selected, setSelected] = useState(0);
  const [levels, setLevels] = useState({});
  const [targetDate, setTargetDate] = useState(addDays(todayISO(), 60));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // when the saved profile arrives, fill the form with it (student is changing company)
  useEffect(() => {
    const p = profile.data;
    if (p && p.onboarded) {
      setSelected(p.company.id);
      setLevels(p.levels || {});
      setTargetDate(p.targetDate);
    }
  }, [profile.data]);

  const company = (companies.data ? companies.data.companies : []).find((c) => c.id === selected);

  async function save(e) {
    e.preventDefault();
    setError("");
    if (!selected) return setError("Please choose a company.");
    if (!targetDate || targetDate < addDays(todayISO(), 7)) return setError("Choose a target date at least a week from today.");

    const finalLevels = {};
    company.areas.forEach((a) => { finalLevels[a.area] = levels[a.area] || "Beginner"; });

    setSaving(true);
    try {
      await api("/api/student/onboard", { method: "POST", body: { companyId: selected, targetDate, levels: finalLevels } });
      window.location.href = DASHBOARD_URL;
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const changing = profile.data && profile.data.onboarded;

  return (
    <Layout role="student">
      <header className="page-header">
        <div>
          <h1>{changing ? "Change your target" : "Welcome, " + getUser().name}</h1>
          <p>Pick your target company, tell us your current level, and we will build your roadmap.</p>
        </div>
      </header>

      <Status loading={companies.loading || profile.loading} error={companies.error || profile.error} />

      {companies.data && (
        <form onSubmit={save}>
          <div className="card section">
            <h2>1. Target company</h2>
            <div className="choice-grid">
              {companies.data.companies.map((c) => (
                <label className="choice" key={c.id}>
                  <input type="radio" name="company" value={c.id} checked={selected === c.id} onChange={() => setSelected(c.id)} />
                  <span className="box">
                    <strong>{c.name}</strong>
                    <span>{c.areas.map((a) => a.area).join(", ")}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="card section">
            <h2>2. Your current level in each area</h2>
            <p className="muted small" style={{ marginTop: -8 }}>
              Beginner: all questions. Intermediate: half of the easy ones are skipped. Advanced: all easy ones are skipped.
            </p>
            {!company && <p className="empty">Choose a company above to see what it needs.</p>}
            {company && company.areas.map((a) => (
              <div className="field" key={a.area}>
                <label htmlFor={"lvl-" + a.area}>
                  {a.area} <span className="muted small">({a.topics.map((t) => t.name).join(", ")})</span>
                </label>
                <select
                  id={"lvl-" + a.area}
                  value={levels[a.area] || "Beginner"}
                  onChange={(e) => setLevels({ ...levels, [a.area]: e.target.value })}
                >
                  {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
            ))}
          </div>

          <div className="card section">
            <h2>3. Target date</h2>
            <p className="muted small" style={{ marginTop: -8 }}>
              Your deadlines are spread evenly until this date (placement drive, test, or your own goal).
            </p>
            <div className="field" style={{ maxWidth: 260 }}>
              <label htmlFor="target">Finish preparation by</label>
              <input type="date" id="target" value={targetDate} min={addDays(todayISO(), 7)} onChange={(e) => setTargetDate(e.target.value)} />
            </div>
          </div>

          {error && <p style={{ color: "#B91C1C", fontSize: 14 }}>{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Building..." : "Build my roadmap"}
          </button>
        </form>
      )}
    </Layout>
  );
}
