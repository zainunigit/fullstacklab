import { useState } from "react";
import { api } from "../api/client.js";
import FormMessage from "./FormMessage.jsx";

export default function PasswordRecovery() {
  const [forgotEmail, setForgotEmail] = useState("");
  const [reset, setReset] = useState({ email: "", token: "", newPassword: "" });
  const [forgotMsg, setForgotMsg] = useState(null);
  const [resetMsg, setResetMsg] = useState(null);

  async function handleForgot(e) {
    e.preventDefault();
    try {
      const email = forgotEmail.trim();
      const result = await api("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
      if (result.resetToken) {
        // Demo only: a real store would e-mail this token.
        setReset((r) => ({ ...r, email, token: result.resetToken }));
        setForgotMsg({ ok: true, text: `${result.message}. Token filled in below (valid ${result.expiresInMinutes} minutes).` });
      } else {
        setForgotMsg({ ok: true, text: result.message });
      }
    } catch (err) {
      setForgotMsg({ ok: false, text: err.message });
    }
  }

  async function handleReset(e) {
    e.preventDefault();
    try {
      const result = await api("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ email: reset.email.trim(), token: reset.token.trim(), newPassword: reset.newPassword }),
      });
      setResetMsg({ ok: true, text: result.message });
      setReset((r) => ({ ...r, token: "", newPassword: "" }));
    } catch (err) {
      setResetMsg({ ok: false, text: err.message });
    }
  }

  const setR = (key) => (e) => setReset((r) => ({ ...r, [key]: e.target.value }));

  return (
    <div className="mt-3">
      <form onSubmit={handleForgot}>
        <label htmlFor="forgot-email" className="form-label">Account email</label>
        <input id="forgot-email" type="email" className="form-control mb-2" required value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
        <button className="btn btn-outline-primary btn-sm" type="submit">Request Password Recovery</button>
      </form>
      <FormMessage message={forgotMsg} className="mt-2" />
      <div className="alert alert-info small mt-2 mb-0">
        Demo only: no email is sent. The backend returns the reset token in the response and this page fills it in below for you.
      </div>
      <form className="mt-3" onSubmit={handleReset}>
        <label htmlFor="reset-email" className="form-label">Reset your password</label>
        <input id="reset-email" type="email" className="form-control mb-2" placeholder="Account email" required value={reset.email} onChange={setR("email")} />
        <input id="reset-token" className="form-control mb-2" placeholder="Reset token (filled in automatically in this demo)" required value={reset.token} onChange={setR("token")} />
        <input id="reset-password" type="password" className="form-control mb-2" placeholder="New password (min 6 characters)" required minLength={6} value={reset.newPassword} onChange={setR("newPassword")} />
        <button className="btn btn-outline-secondary btn-sm" type="submit">Reset Password</button>
      </form>
      <FormMessage message={resetMsg} className="mt-2" />
    </div>
  );
}
