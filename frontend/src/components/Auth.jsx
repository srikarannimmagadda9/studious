import { useState } from "react";
import * as api from "../api";

function Auth({ onAuthed, initialMode = "login", onBack }) {
  const [signup, setSignup] = useState(initialMode === "signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function switchMode(isSignup) {
    setSignup(isSignup);
    setError("");
  }

  // Both forms share the same submit path; signup adds the name field.
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = signup
        ? await api.signup(name.trim(), email.trim(), password)
        : await api.login(email.trim(), password);
      await onAuthed(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-split">
      <div className="auth-left">
        <h1 className="auth-brand">Studious</h1>

        <p className="auth-tagline">
          Plan the week, focus in timed sessions, and see your progress.
        </p>

        <ul className="auth-bullets">
          <li>Prioritize tasks in the Eisenhower matrix</li>
          <li>Focus with the Pomodoro timer and study sounds</li>
          <li>Track your focus time and streaks</li>
        </ul>
      </div>

      <div className="auth-right">
        <div className="auth-form-box">
          {onBack && (
            <button className="auth-back-link" type="button" onClick={onBack}>
              ← Back to home
            </button>
          )}

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${!signup ? "is-active" : ""}`}
              onClick={() => switchMode(false)}
            >
              Login
            </button>

            <button
              type="button"
              className={`auth-tab ${signup ? "is-active" : ""}`}
              onClick={() => switchMode(true)}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {signup && (
              <div className="field-group">
                <label htmlFor="auth-name">Name</label>
                <input
                  id="auth-name"
                  className="text-input"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="field-group">
              <label htmlFor="auth-email">Email</label>
              <input
                id="auth-email"
                className="text-input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                className="text-input"
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {signup && <span className="field-hint">At least 8 characters</span>}
            </div>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="btn-pill btn-solid auth-submit" type="submit" disabled={loading}>
              {loading ? "Please wait…" : signup ? "Create Account" : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Auth;
