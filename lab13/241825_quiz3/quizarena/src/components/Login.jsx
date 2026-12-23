export default function Login({ users, onLogin }) {
  return (
    <div className="login">
      <h1>QuizArena</h1>
      <p className="muted">Demo login: choose a user to open their panel.</p>
      <div className="grid">
        {users.map((u) => (
          <button key={u.id} className="card user-card" onClick={() => onLogin(u.id)}>
            <strong>{u.name}</strong>
            <span className={`badge ${u.role}`}>{u.role}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
