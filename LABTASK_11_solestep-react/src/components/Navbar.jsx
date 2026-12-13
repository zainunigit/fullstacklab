import { useState } from "react";
import { useAuth } from "../state/AuthContext.jsx";

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [["home", "Home"], ["products", "Shoes"], ["reviews", "Reviews"], ["cart", "Cart"], ["checkout", "Checkout"]];

  return (
    <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top">
      <div className="container">
        <a className="navbar-brand fw-bold text-primary fs-3" href="#home">SoleStep</a>
        <button className="navbar-toggler" type="button" onClick={() => setOpen((o) => !o)} aria-label="Toggle navigation">
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${open ? "show" : ""}`}>
          <ul className="navbar-nav mx-auto">
            {links.map(([id, label]) => (
              <li className="nav-item" key={id}>
                <a className="nav-link" href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>
              </li>
            ))}
          </ul>
          {isLoggedIn ? (
            <div className="d-flex align-items-center gap-2">
              <span className="small text-secondary">Hi, {user.fullName}{user.role === "admin" ? " (admin)" : ""}</span>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => logout().catch(() => {})}>Log Out</button>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <a href="#login" className="btn btn-outline-primary">Login</a>
              <a href="#signup" className="btn btn-primary">Sign Up</a>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
