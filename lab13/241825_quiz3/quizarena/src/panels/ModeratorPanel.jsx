import { useState } from "react";
import Tabs from "../components/Tabs.jsx";

export default function ModeratorPanel({ db }) {
  const [tab, setTab] = useState("Reports");

  // UPDATE report status
  function setStatus(id, status) {
    db.setReports(db.reports.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  // DELETE report
  function removeReport(id) {
    db.setReports(db.reports.filter((r) => r.id !== id));
  }

  // UPDATE quiz (publish / unpublish)
  function togglePublish(quiz) {
    db.setQuizzes(db.quizzes.map((q) => (q.id === quiz.id ? { ...q, published: !q.published } : q)));
  }

  // DELETE quiz
  function removeQuiz(id) {
    if (confirm("Delete this quiz permanently?")) db.setQuizzes(db.quizzes.filter((q) => q.id !== id));
  }

  return (
    <div>
      <h2>Moderator Panel</h2>
      <Tabs tabs={["Reports", "All Quizzes"]} active={tab} onChange={setTab} />

      {tab === "Reports" &&
        (db.reports.length === 0 ? <p className="muted">No reports. All clear!</p> : (
          <table>
            <thead><tr><th>Quiz</th><th>Reason</th><th>By</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {db.reports.map((r) => {
                const quiz = db.quizzes.find((q) => q.id === r.quizId);
                const reporter = db.users.find((u) => u.id === r.reporterId);
                return (
                  <tr key={r.id}>
                    <td>{quiz ? quiz.title : "(deleted)"}</td>
                    <td>{r.reason}</td>
                    <td>{reporter ? reporter.name : "?"}</td>
                    <td><span className={`badge ${r.status}`}>{r.status}</span></td>
                    <td>
                      {r.status === "open"
                        ? <button className="primary" onClick={() => setStatus(r.id, "resolved")}>Resolve</button>
                        : <button onClick={() => setStatus(r.id, "open")}>Reopen</button>}
                      <button className="danger" onClick={() => removeReport(r.id)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ))}

      {tab === "All Quizzes" && (
        <table>
          <thead><tr><th>Title</th><th>Owner</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {db.quizzes.map((q) => {
              const owner = db.users.find((u) => u.id === q.ownerId);
              return (
                <tr key={q.id}>
                  <td>{q.title}</td>
                  <td>{owner ? owner.name : "?"}</td>
                  <td>{q.published ? "Published" : "Hidden"}</td>
                  <td>
                    <button onClick={() => togglePublish(q)}>{q.published ? "Hide" : "Publish"}</button>
                    <button className="danger" onClick={() => removeQuiz(q.id)}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
