import { useState } from "react";
import { uid } from "../storage.js";

export default function TeacherPanel({ db, user }) {
  const [title, setTitle] = useState("");
  const [quizId, setQuizId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [editId, setEditId] = useState(null);

  const published = db.quizzes.filter((q) => q.published);
  const mine = db.challenges.filter((c) => c.teacherId === user.id);

  function reset() {
    setTitle("");
    setQuizId("");
    setDueDate("");
    setEditId(null);
  }

  // CREATE / UPDATE challenge
  function save(e) {
    e.preventDefault();
    if (!title.trim() || !quizId) return;
    if (editId) {
      db.setChallenges(db.challenges.map((c) => (c.id === editId ? { ...c, title, quizId, dueDate } : c)));
    } else {
      db.setChallenges([...db.challenges, { id: uid(), title: title.trim(), quizId, dueDate, teacherId: user.id }]);
    }
    reset();
  }

  function startEdit(c) {
    setEditId(c.id);
    setTitle(c.title);
    setQuizId(c.quizId);
    setDueDate(c.dueDate);
  }

  // DELETE challenge
  function remove(id) {
    if (confirm("Delete this challenge?")) db.setChallenges(db.challenges.filter((c) => c.id !== id));
  }

  return (
    <div>
      <h2>Teacher Panel</h2>
      <form className="row card" onSubmit={save}>
        <input placeholder="Challenge title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select value={quizId} onChange={(e) => setQuizId(e.target.value)}>
          <option value="">Choose quiz...</option>
          {published.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <button className="primary">{editId ? "Save" : "Assign challenge"}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>

      {mine.length === 0 && <p className="muted">You have not assigned any challenges.</p>}
      {mine.map((c) => {
        const quiz = db.quizzes.find((q) => q.id === c.quizId);
        const results = db.scores.filter((s) => s.quizId === c.quizId);
        return (
          <div key={c.id} className="card">
            <div className="row space">
              <div>
                <strong>{c.title}</strong>
                <div className="muted">Quiz: {quiz ? quiz.title : "(removed)"} · Due {c.dueDate || "no date"}</div>
              </div>
              <div>
                <button onClick={() => startEdit(c)}>Edit</button>
                <button className="danger" onClick={() => remove(c.id)}>Delete</button>
              </div>
            </div>
            <h4>Results ({results.length})</h4>
            {results.length === 0 ? <p className="muted">No results yet.</p> : (
              <table>
                <thead><tr><th>Student</th><th>Score</th><th>Date</th></tr></thead>
                <tbody>
                  {results.map((s) => {
                    const u = db.users.find((x) => x.id === s.userId);
                    return <tr key={s.id}><td>{u ? u.name : "?"}</td><td>{s.score} / {s.total}</td><td>{s.date}</td></tr>;
                  })}
                </tbody>
              </table>
            )}
          </div>
        );
      })}
    </div>
  );
}
