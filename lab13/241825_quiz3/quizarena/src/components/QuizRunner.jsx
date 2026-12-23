import { useState } from "react";

// Plays a list of questions one by one and reports the final score.
export default function QuizRunner({ title, questions, onFinish, onClose }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  if (!questions.length) {
    return (
      <div className="card">
        <p>This quiz has no questions yet.</p>
        <button onClick={onClose}>Back</button>
      </div>
    );
  }

  const q = questions[i];

  function choose(k) {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.answer) setScore((s) => s + 1);
  }

  function next() {
    if (i + 1 >= questions.length) {
      setDone(true);
      onFinish(score);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  }

  if (done) {
    return (
      <div className="card center">
        <h2>Finished: {title}</h2>
        <p className="big">
          {score} / {questions.length}
        </p>
        <button onClick={onClose}>Back</button>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>{title}</h3>
      <p className="muted">
        Question {i + 1} of {questions.length}
      </p>
      <h2>{q.text}</h2>
      <div className="options">
        {q.options.map((opt, k) => {
          let cls = "option";
          if (picked !== null) {
            if (k === q.answer) cls += " correct";
            else if (k === picked) cls += " wrong";
          }
          return (
            <button key={k} className={cls} onClick={() => choose(k)}>
              {opt}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <button className="primary" onClick={next}>
          {i + 1 >= questions.length ? "Finish" : "Next"}
        </button>
      )}
    </div>
  );
}
