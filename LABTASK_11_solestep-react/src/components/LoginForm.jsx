import { useState } from "react";
import { useAuth } from "../state/AuthContext.jsx";
import FormMessage from "./FormMessage.jsx";
import PasswordRecovery from "./PasswordRecovery.jsx";

export default function LoginForm() {
  const { login, logout } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState(null);
  const [showForgot, setShowForgot] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const result = await login(form.email.trim(), form.password);
      setMessage({ ok: true, text: `Welcome, ${result.user.fullName}! ${result.message}.` });
      setForm({ email: "", password: "" });
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    }
  }

  async function handleLogout() {
    try { await logout(); setMessage({ ok: true, text: "You have been logged out." }); }
    catch (err) { setMessage({ ok: false, text: err.message }); }
  }

  return (
    <section id="login" className="bg-white py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-5">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4 p-md-5">
                <div className="text-center mb-4">
                  <h2 className="fw-bold">Welcome Back</h2>
                  <p className="text-secondary">Login to your SoleStep account.</p>
                </div>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3"><label className="form-label" htmlFor="login-email">Email Address</label>
                    <input id="login-email" type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                  <div className="mb-3"><label className="form-label" htmlFor="login-password">Password</label>
                    <input id="login-password" type="password" className="form-control" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
                  <button type="submit" className="btn btn-primary w-100">Login</button>
                  <FormMessage message={message} />
                </form>
                <hr />
                <div className="d-flex justify-content-between flex-wrap gap-2">
                  <button className="btn btn-link p-0 text-decoration-none" type="button" onClick={() => setShowForgot((s) => !s)}>Forgot Password?</button>
                  <button className="btn btn-outline-secondary btn-sm" type="button" onClick={handleLogout}>Log Out</button>
                </div>
                {showForgot && <PasswordRecovery />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
