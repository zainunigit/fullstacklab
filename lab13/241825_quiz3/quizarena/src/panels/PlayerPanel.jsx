import { useEffect, useState } from "react";
import { uid } from "../storage.js";
import { fetchCategories, fetchQuestions } from "../api.js";
import Tabs from "../components/Tabs.jsx";
import QuizRunner from "../components/QuizRunner.jsx";

export default function PlayerPanel({ db, user }) {
  const [tab, setTab] = useState("Quizzes");
  const [playing, setPlaying] = useState(null); // { title, quizId, questions }
  const [categories, setCategories] = useState([]);
  const [cat, setCat] = useState("");
  const [diff, setDiff] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  const published = db.quizzes.filter((q) => q.published);
  const myScores = db.scores.filter((s) => s.userId === user.id);

  // CREATE score
  function finish(score) {
    db.setScores([
      ...db.scores,
      { id: uid(), userId: user.id, quizId: playing.quizId, title: playing.title, score, total: playing.questions.length, date: new Date().toLocaleDateString() },
    ]);
  }

  // CREATE report
  function report(quiz) {
    const reason = prompt(`Why are you reporting "${quiz.title}"?`);
    if (reason && reason.trim()) {
      db.setReports([...db.reports, { id: uid(), quizId: quiz.id, reporterId: user.id, reason: reason.trim(), status: "open" }]);
      alert("Report sent to moderators.");
    }
  }

  // DELETE score
  function removeScore(id) {
    db.setScores(db.scores.filter((s) => s.id !== id));
  }

  // EXTERNAL API: live quick play
  async function quickPlay() {
    setLoading(true);
    setMsg("");
    try {
      const questions = await fetchQuestions({ amount: 10, category: cat, difficulty: diff });
      setPlaying({ title: "Quick Play (live from API)", quizId: "live", questions });
    } catch (err) {
      setMsg(err.message);
    }
    setLoading(false);
  }

  if (playing) {
    return <QuizRunner title={playing.title} questions={playing.questions} onFinish={finish} onClose={() => setPlaying(null)} />;
  }

  // Leaderboard: total points per player
  const board = db.users
    .filter((u) => u.role === "Player")
    .map((u) => ({ name: u.name, points: db.scores.filter((s) => s.userId === u.id).reduce((a, s) => a + s.score, 0) }))
    .sort((a, b) => b.points - a.points);

  const myChallenges = db.challenges;

  return (
    <div>
      <h2>Player Panel</h2>
      <Tabs tabs={["Quizzes", "Quick Play", "Challenges", "Leaderboard", "My History"]} active={tab} onChange={setTab} />

      {tab === "Quizzes" &&
        (published.length === 0 ? <p className="muted">No published quizzes.</p> : published.map((q) => (
          <div key={q.id} className="card row space">
            <div>
              <strong>{q.title}</strong>
              <div className="muted">{q.questions.length} questions · {q.difficulty}</div>
            </div>
            <div>
              <button className="primary" onClick={() => setPlaying({ title: q.title, quizId: q.id, questions: q.questions })}>Play</button>
              <button onClick={() => report(q)}>Report</button>
            </div>
          </div>
        )))}

      {tab === "Quick Play" && (
        <div className="card">
          <h3>Play 10 random questions from Open Trivia DB</h3>
          <div className="row">
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">Any category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={diff} onChange={(e) => setDiff(e.target.value)}>
              <option value="">Any difficulty</option>
              <option>easy</option><option>medium</option><option>hard</option>
            </select>
            <button className="primary" onClick={quickPlay} disabled={loading}>{loading ? "Loading..." : "Start"}</button>
          </div>
          {msg && <p className="notice">{msg}</p>}
        </div>
      )}

      {tab === "Challenges" &&
        (myChallenges.length === 0 ? <p className="muted">No challenges from teachers yet.</p> : myChallenges.map((c) => {
          const quiz = db.quizzes.find((q) => q.id === c.quizId);
          const teacher = db.users.find((u) => u.id === c.teacherId);
          return (
            <div key={c.id} className="card row space">
              <div>
                <strong>{c.title}</strong>
                <div className="muted">By {teacher ? teacher.name : "unknown"} · Due {c.dueDate || "no date"}</div>
              </div>
              {quiz ? (
                <button className="primary" onClick={() => setPlaying({ title: c.title, quizId: quiz.id, questions: quiz.questions })}>Play</button>
              ) : <span className="muted">Quiz removed</span>}
            </div>
          );
        }))}

      {tab === "Leaderboard" && (
        <table>
          <thead><tr><th>#</th><th>Player</th><th>Total points</th></tr></thead>
          <tbody>
            {board.map((b, i) => <tr key={b.name}><td>{i + 1}</td><td>{b.name}</td><td>{b.points}</td></tr>)}
          </tbody>
        </table>
      )}

      {tab === "My History" &&
        (myScores.length === 0 ? <p className="muted">You have not played yet.</p> : (
          <table>
            <thead><tr><th>Quiz</th><th>Score</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {myScores.map((s) => (
                <tr key={s.id}>
                  <td>{s.title}</td><td>{s.score} / {s.total}</td><td>{s.date}</td>
                  <td><button className="danger" onClick={() => removeScore(s.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
    </div>
  );
}
