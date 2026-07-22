import { FormEvent, useId, useState } from "react";
import { SacredCanvas } from "./components/SacredCanvas";

type FormStatus = "idle" | "ready";

export default function App() {
  const emailId = useId();
  const passwordId = useId();
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<FormStatus>("idle");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("ready");
  };

  return (
    <main className="login-page">
      <SacredCanvas />
      <div className="cathedral-light" aria-hidden="true" />

      <section className="brand-panel" aria-labelledby="brand-title">
        <div className="brand-content">
          <p className="eyebrow">
            <span aria-hidden="true">✦</span>
            Online turn-based roleplaying
          </p>
          <h1 className="sr-only" id="brand-title">
            Holy D20
          </h1>
          <img
            className="brand-logo"
            src="/holy-d20-logo.png"
            alt="Holy D20 — Gather your party. Shape your legend."
          />
          <p className="brand-note">Every legend begins at the table.</p>
        </div>
      </section>

      <section className="login-panel" aria-labelledby="login-heading">
        <div className="login-card">
          <header className="card-header">
            <div className="mini-mark" aria-hidden="true">
              <span>20</span>
            </div>
            <div>
              <p className="card-kicker">The gates are open</p>
              <h2 id="login-heading">Welcome, adventurer</h2>
            </div>
          </header>

          <p className="card-intro">
            Enter your credentials to return to your campaigns.
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="field-group">
              <label htmlFor={emailId}>Email address</label>
              <div className="input-shell">
                <span className="field-icon" aria-hidden="true">@</span>
                <input
                  id={emailId}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="adventurer@example.com"
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor={passwordId}>Password</label>
              <div className="input-shell">
                <span className="field-icon key-icon" aria-hidden="true">✦</span>
                <input
                  id={passwordId}
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  minLength={8}
                  required
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" name="remember" />
                <span>Remember me</span>
              </label>
              <button className="text-button" type="button">
                Forgot password?
              </button>
            </div>

            <button className="primary-button" type="submit">
              <span>Enter the Realm</span>
              <span aria-hidden="true">→</span>
            </button>

            <p className="form-status" aria-live="polite">
              {status === "ready"
                ? "The interface is ready. Authentication will connect in the next milestone."
                : ""}
            </p>
          </form>

          <div className="divider"><span>or continue with</span></div>

          <div className="social-grid" aria-label="Social sign in options">
            <button className="social-button" type="button">
              <span className="social-icon google-icon" aria-hidden="true">G</span>
              Google
            </button>
            <button className="social-button" type="button">
              <span className="social-icon discord-icon" aria-hidden="true">◈</span>
              Discord
            </button>
          </div>

          <p className="signup-copy">
            New adventurer? <button className="text-button" type="button">Create an account</button>
          </p>

          <footer className="card-footer">
            <span aria-hidden="true">◆</span>
            Your campaign awaits
            <span aria-hidden="true">◆</span>
          </footer>
        </div>
      </section>
    </main>
  );
}

