import React, { useState } from "react";
import Layout from "../../Layout.jsx";
import { api, getUser } from "../../api.js";
import { useApi } from "../../hooks.js";
import { Badge, Status, toast } from "../../ui.jsx";

const tone = (s) => (s === "active" ? "green" : s === "pending" ? "amber" : "red");

export default function AdminUsers() {
  const page = useApi("/api/admin/users");
  const [role, setRole] = useState("all");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const me = getUser();

  // run an admin action, then show a message and load the list again
  async function run(path, options, okMessage) {
    try {
      await api(path, options);
      toast(okMessage);
      page.reload();
    } catch (err) {
      toast(err.message);
      page.reload();
    }
  }

  const users = page.data ? page.data.users : [];
  const mentors = users.filter((u) => u.role === "mentor" && u.status === "active");
  const pending = users.filter((u) => u.role === "mentor" && u.status === "pending").length;
  const unassigned = users.filter((u) => u.role === "student" && !u.mentorId).length;
  const shown = users.filter((u) => {
    if (role !== "all" && u.role !== role) return false;
    return !search || (u.name + " " + u.email).toLowerCase().includes(search.toLowerCase());
  });

  async function addMentor(e) {
    e.preventDefault();
    try {
      await api("/api/admin/users", { method: "POST", body: { ...form, role: "mentor" } });
      toast("Mentor added");
      setForm({ name: "", email: "", password: "" });
      page.reload();
    } catch (err) {
      toast(err.message);
    }
  }

  return (
    <Layout role="admin">
      <header className="page-header">
        <div>
          <h1>Users</h1>
          <p>{users.length} accounts. {pending} mentor(s) waiting for approval.</p>
        </div>
        <button type="button" className="btn btn-outline" disabled={!unassigned}
                onClick={() => run("/api/admin/auto-assign", { method: "POST" }, unassigned + " student(s) assigned")}>
          Auto-assign {unassigned} unassigned student(s)
        </button>
      </header>

      <Status loading={page.loading && !page.data} error={page.error} />

      {page.data && (
        <>
          <div className="card section">
            <div className="toolbar">
              <div className="grow">
                <input type="search" placeholder="Search by name or email" aria-label="Search users" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div>
                <select aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="all">All roles</option><option value="student">Students</option>
                  <option value="mentor">Mentors</option><option value="admin">Admins</option>
                </select>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data" style={{ minWidth: 760 }}>
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Mentor</th><th>Actions</th></tr></thead>
                <tbody>
                  {shown.length === 0 && <tr><td colSpan="6" className="empty">No users match.</td></tr>}
                  {shown.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td style={{ textTransform: "capitalize" }}>{u.role}</td>
                      <td><Badge tone={tone(u.status)}>{u.status}</Badge></td>
                      <td>
                        {u.role === "student" ? (
                          <select aria-label={"Mentor of " + u.name} style={{ minWidth: 150 }} value={u.mentorId || ""}
                                  onChange={(e) => run("/api/admin/users/" + u.id + "/assign-mentor", { method: "POST", body: { mentorId: e.target.value } }, "Mentor updated")}>
                            <option value="">Not assigned</option>
                            {mentors.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                          </select>
                        ) : u.role === "mentor" ? u.studentCount + " students" : "-"}
                      </td>
                      <td>
                        <span className="actions">
                          {u.status === "pending" && (
                            <button type="button" className="btn btn-primary btn-sm"
                                    onClick={() => run("/api/admin/users/" + u.id + "/status", { method: "PATCH", body: { status: "active" } }, u.name + " approved")}>Approve</button>
                          )}
                          {u.id !== me.id && u.role !== "admin" && (
                            u.status === "blocked" ? (
                              <button type="button" className="btn btn-outline btn-sm"
                                      onClick={() => run("/api/admin/users/" + u.id + "/status", { method: "PATCH", body: { status: "active" } }, u.name + " unblocked")}>Unblock</button>
                            ) : (
                              <button type="button" className="btn btn-outline btn-sm"
                                      onClick={() => run("/api/admin/users/" + u.id + "/status", { method: "PATCH", body: { status: "blocked" } }, u.name + " blocked")}>Block</button>
                            )
                          )}
                          {u.id !== me.id && u.role !== "admin" && (
                            <button type="button" className="btn btn-danger btn-sm"
                                    onClick={() => { if (window.confirm("Delete " + u.name + "? This removes their data.")) run("/api/admin/users/" + u.id, { method: "DELETE" }, "User deleted"); }}>Delete</button>
                          )}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>Add a mentor</h2>
            <p className="muted small" style={{ marginTop: -8 }}>Mentors cannot register themselves. Create the account here and share the password with them.</p>
            <form onSubmit={addMentor}>
              <div className="form-row">
                <div className="field"><label htmlFor="mName">Name</label>
                  <input type="text" id="mName" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="field"><label htmlFor="mEmail">Email</label>
                  <input type="email" id="mEmail" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                <div className="field"><label htmlFor="mPass">Password (6+ characters)</label>
                  <input type="text" id="mPass" required minLength="6" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
              </div>
              <button type="submit" className="btn btn-primary">Add mentor</button>
            </form>
          </div>
        </>
      )}
    </Layout>
  );
}
