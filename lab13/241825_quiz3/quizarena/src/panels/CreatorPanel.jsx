import { useEffect, useState } from "react";
import { uid } from "../storage.js";
import { fetchCategories, fetchQuestions } from "../api.js";

const emptyQ = { text: "", options: ["", "", "", ""], answer: 0 };

export default function CreatorPanel({ db, user }) {
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const mine = db.quizzes.filter((q) => q.ownerId === user.id);
  const editing = db.quizzes.find((q) => q.id === editingId);

  // CREATE quiz
  function addQuiz(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const quiz = { id: uid(), title: title.trim(), category: "General", difficulty: "easy", ownerId: user.id, published: false, questions: [] };
    db.setQuizzes([...db.quizzes, quiz]);
    setTitle("");
    setEditingId(quiz.id);
  }

  // DELETE quiz
  function removeQuiz(id) {
    if (confirm("Delete this quiz?")) db.setQuizzes(db.quizzes.filter((q) => q.id !== id));
  }

  if (editing) {
    return <QuizEditor quiz={editing} db={db} onBack={() => setEditingId(null)} />;
  }

  return (
    <div>
      <h2>Creator Panel</h2>
      <form className="row card" onSubmit={addQuiz}>
        <input placeholder="New quiz title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="primary">Create quiz</button>
      </form>

      {mine.length === 0 && <p className="muted">You have no quizzes yet.</p>}
      {mine.map((q) => (
        <div key={q.id} className="card row space">
          <div>
            <strong>{q.title}</strong>
            <div className="muted">
              {q.questions.length} questions · {q.difficulty} · {q.published ? "Published" : "Draft"}
            </div>
          </div>
          <div>
            <button onClick={() => setEditingId(q.id)}>Edit</button>
            <button className="danger" onClick={() => removeQuiz(q.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function QuizEditor({ quiz, db, onBack }) {
  const [form, setForm] = useState(emptyQ);
  const [editQId, setEditQId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [cat, setCat] = useState("");
  const [diff, setDiff] = useState("");
  const [amount, setAmount] = useState(5);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setMsg("Could not load categories (check internet)."));
  }, []);

  // UPDATE quiz
  function updateQuiz(changes) {
    db.setQuizzes(db.quizzes.map((q) => (q.id === quiz.id ? { ...q, ...changes } : q)));
  }

  // CREATE / UPDATE question
  function saveQuestion(e) {
    e.preventDefault();
    if (!form.text.trim() || form.options.some((o) => !o.trim())) {
      setMsg("Fill the question and all 4 options.");
      return;
    }
    if (editQId) {
      updateQuiz({ questions: quiz.questions.map((q) => (q.id === editQId ? { ...form, id: editQId } : q)) });
    } else {
      updateQuiz({ questions: [...quiz.questions, { ...form, id: uid() }] });
    }
    setForm(emptyQ);
    setEditQId(null);
    setMsg("");
  }

  function startEditQuestion(q) {
    setForm({ text: q.text, options: [...q.options], answer: q.answer });
    setEditQId(q.id);
  }

  // DELETE question
  function removeQuestion(id) {
    updateQuiz({ questions: quiz.questions.filter((q) => q.id !== id) });
  }

  // EXTERNAL API: import questions from Open Trivia DB
  async function importQuestions() {
    setLoading(true);
    setMsg("");
    try {
      const qs = await fetchQuestions({ amount, category: cat, difficulty: diff });
      updateQuiz({ questions: [...quiz.questions, ...qs] });
      setMsg(`Imported ${qs.length} questions.`);
    } catch (err) {
      setMsg(err.message);
    }
    setLoading(false);
  }

  return (
    <div>
      <button onClick={onBack}>← Back</button>
      <h2>Edit quiz</h2>

      <div className="card row">
        <input value={quiz.title} onChange={(e) => updateQuiz({ title: e.target.value })} />
        <select value={quiz.difficulty} onChange={(e) => updateQuiz({ difficulty: e.target.value })}>
          <option>easy</option><option>medium</option><option>hard</option>
        </select>
        <label>
          <input type="checkbox" checked={quiz.published} onChange={(e) => updateQuiz({ published: e.target.checked })} /> Published
        </label>
      </div>

      <div className="card">
        <h3>Import questions from Open Trivia DB (API)</h3>
        <div className="row">
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Any category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={diff} onChange={(e) => setDiff(e.target.value)}>
            <option value="">Any difficulty</option>
            <option>easy</option><option>medium</option><option>hard</option>
          </select>
          <input type="number" min="1" max="20" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: 70 }} />
          <button className="primary" onClick={importQuestions} disabled={loading}>{loading ? "Loading..." : "Import"}</button>
        </div>
      </div>

      <form className="card" onSubmit={saveQuestion}>
        <h3>{editQId ? "Edit question" : "Add your own question"}</h3>
        <input placeholder="Question text" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
        {form.options.map((o, k) => (
          <div className="row" key={k}>
            <input type="radio" name="correct" checked={form.answer === k} onChange={() => setForm({ ...form, answer: k })} />
            <input
              placeholder={`Option ${k + 1}`}
              value={o}
              onChange={(e) => setForm({ ...form, options: form.options.map((x, j) => (j === k ? e.target.value : x)) })}
            />
          </div>
        ))}
        <p className="muted">Select the radio button next to the correct answer.</p>
        <button className="primary">{editQId ? "Save question" : "Add question"}</button>
        {editQId && <button type="button" onClick={() => { setEditQId(null); setForm(emptyQ); }}>Cancel</button>}
      </form>

      {msg && <p className="notice">{msg}</p>}

      <h3>Questions ({quiz.questions.length})</h3>
      {quiz.questions.map((q, n) => (
        <div key={q.id} className="card row space">
          <div>
            <strong>{n + 1}. {q.text}</strong>
            <div className="muted">Answer: {q.options[q.answer]}</div>
          </div>
          <div>
            <button onClick={() => startEditQuestion(q)}>Edit</button>
            <button className="danger" onClick={() => removeQuestion(q.id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
