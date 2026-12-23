import { uid } from "./storage.js";

// External API: Open Trivia DB (free, no key needed) -> https://opentdb.com
const BASE = "https://opentdb.com";

// The API returns text with HTML entities (&quot; etc.), so we decode it.
function decode(str) {
  const el = document.createElement("textarea");
  el.innerHTML = str;
  return el.value;
}

export async function fetchCategories() {
  const res = await fetch(`${BASE}/api_category.php`);
  const data = await res.json();
  return data.trivia_categories;
}

export async function fetchQuestions({ amount = 5, category = "", difficulty = "" }) {
  const params = new URLSearchParams({ amount, type: "multiple" });
  if (category) params.set("category", category);
  if (difficulty) params.set("difficulty", difficulty);

  const res = await fetch(`${BASE}/api.php?${params}`);
  const data = await res.json();

  if (data.response_code === 5) throw new Error("Too many requests. Wait 5 seconds and try again.");
  if (data.response_code !== 0) throw new Error("No questions found for these options.");

  return data.results.map((q) => {
    const correct = decode(q.correct_answer);
    const options = [...q.incorrect_answers.map(decode), correct].sort(() => Math.random() - 0.5);
    return { id: uid(), text: decode(q.question), options, answer: options.indexOf(correct) };
  });
}
