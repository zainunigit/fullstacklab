import { useLocalStorage } from "./storage.js";
import { seedUsers, seedQuizzes, seedChallenges, seedScores, seedReports } from "./seed.js";
import Login from "./components/Login.jsx";
import AdminPanel from "./panels/AdminPanel.jsx";
import CreatorPanel from "./panels/CreatorPanel.jsx";
import PlayerPanel from "./panels/PlayerPanel.jsx";
import ModeratorPanel from "./panels/ModeratorPanel.jsx";
import TeacherPanel from "./panels/TeacherPanel.jsx";

const PANELS = {
  Admin: AdminPanel,
  Creator: CreatorPanel,
  Player: PlayerPanel,
  Moderator: ModeratorPanel,
  Teacher: TeacherPanel,
};

export default function App() {
  const [users, setUsers] = useLocalStorage("qa_users", seedUsers);
  const [quizzes, setQuizzes] = useLocalStorage("qa_quizzes", seedQuizzes);
  const [challenges, setChallenges] = useLocalStorage("qa_challenges", seedChallenges);
  const [scores, setScores] = useLocalStorage("qa_scores", seedScores);
  const [reports, setReports] = useLocalStorage("qa_reports", seedReports);
  const [currentId, setCurrentId] = useLocalStorage("qa_current", null);

  function resetAll() {
    if (!confirm("Reset everything to the demo data?")) return;
    setUsers(seedUsers);
    setQuizzes(seedQuizzes);
    setChallenges(seedChallenges);
    setScores(seedScores);
    setReports(seedReports);
    setCurrentId(null);
  }

  // One shared object passed to every panel (our "database")
  const db = { users, setUsers, quizzes, setQuizzes, challenges, setChallenges, scores, setScores, reports, setReports, resetAll };

  const user = users.find((u) => u.id === currentId);
  if (!user) return <Login users={users} onLogin={setCurrentId} />;

  const Panel = PANELS[user.role];

  return (
    <div className="app">
      <header>
        <h1>QuizArena</h1>
        <div>
          <span className={`badge ${user.role}`}>{user.role}</span> {user.name}
          <button onClick={() => setCurrentId(null)}>Logout</button>
        </div>
      </header>
      <main>
        <Panel db={db} user={user} />
      </main>
    </div>
  );
}
