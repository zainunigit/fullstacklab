import { useState } from "react";
import { uid } from "../storage.js";
import { ROLES } from "../seed.js";
import Tabs from "../components/Tabs.jsx";

export default function AdminPanel({ db, user }) {
  const [tab, setTab] = useState("Overview");
  const [name, setName] = useState("");
  const [role, setRole] = useState("Player");
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("Player");

  // CREATE
  function addUser(e) {
    e.preventDefault();
    if (!name.trim()) return;
    db.setUsers([...db.users, { id: uid(), name: name.trim(), role }]);
    setName("");
  }

  // UPDATE
  function startEdit(u) {
    setEditId(u.id);
    setEditName(u.name);
    setEditRole(u.role);
  }
  function saveEdit() {
    db.setUsers(db.users.map((u) => (u.id === editId ? { ...u, name: editName, role: editRole } : u)));
    setEditId(null);
  }

  // DELETE
  function removeUser(id) {
    if (confirm("Delete this user?")) db.setUsers(db.users.filter((u) => u.id !== id));
  }

  const openReports = db.reports.filter((r) => r.status === "open").length;

  return (
    <div>
      <h2>Admin Panel</h2>
      <Tabs tabs={["Overview", "Users"]} active={tab} onChange={setTab} />

      {tab === "Overview" && (
        <div>
          <div className="stats">
            <div className="card stat"><span className="big">{db.users.length}</span>Users</div>
            <div className="card stat"><span className="big">{db.quizzes.length}</span>Quizzes</div>
            <div className="card stat"><span className="big">{db.scores.length}</span>Games played</div>
            <div className="card stat"><span className="big">{openReports}</span>Open reports</div>
          </div>
          <button className="danger" onClick={db.resetAll}>Reset all demo data</button>
        </div>
      )}

      {tab === "Users" && (
        <div>
          <form className="row card" onSubmit={addUser}>
            <input placeholder="New user name" value={name} onChange={(e) => setName(e.target.value)} />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
            <button className="primary">Add user</button>
          </form>

          <table>
            <thead><tr><th>Name</th><th>Role</th><th>Actions</th></tr></thead>
            <tbody>
              {db.users.map((u) => (
                <tr key={u.id}>
                  {editId === u.id ? (
                    <>
                      <td><input value={editName} onChange={(e) => setEditName(e.target.value)} /></td>
                      <td>
                        <select value={editRole} onChange={(e) => setEditRole(e.target.value)}>
                          {ROLES.map((r) => <option key={r}>{r}</option>)}
                        </select>
                      </td>
                      <td>
                        <button className="primary" onClick={saveEdit}>Save</button>
                        <button onClick={() => setEditId(null)}>Cancel</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{u.name}</td>
                      <td><span className={`badge ${u.role}`}>{u.role}</span></td>
                      <td>
                        <button onClick={() => startEdit(u)}>Edit</button>
                        {u.id !== user.id && <button className="danger" onClick={() => removeUser(u.id)}>Delete</button>}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
