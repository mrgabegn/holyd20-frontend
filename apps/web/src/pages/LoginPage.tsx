import { FormEvent, useId, useState } from "react";
import { Link } from "react-router-dom";
import { login } from "../api/authApi";
import { ApiError, saveAuthSession } from "../api/httpClient";
import { AuthLayout } from "../components/AuthLayout";

type FormStatus =
  | { kind: "idle" }
  | { kind: "loading"; message: string }
  | { kind: "error"; message: string }
  | { kind: "success"; message: string };

export function LoginPage() {
  const emailId = useId();
  const passwordId = useId();
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<FormStatus>({ kind: "idle" });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus({ kind: "loading", message: "Opening the gates…" });

    const form = new FormData(event.currentTarget);

    try {
      const response = await login({
        email: String(form.get("email") ?? "").trim(),
        password: String(form.get("password") ?? ""),
        rememberMe: form.get("remember") === "on",
      });

      saveAuthSession(response.data);
      setStatus({
        kind: "success",
        message: `Welcome back, ${response.data.user.displayName}.`,
      });
    } catch (error) {
      setStatus({
        kind: "error",
        message: error instanceof ApiError
          ? error.message
          : "An unexpected error occurred.",
      });
    }
  };

  const isLoading = status.kind === "loading";

  return (
    <AuthLayout labelledBy="login-heading">
      <div className="login-card">
        <header className="card-header">
          <div className="mini-mark" aria-hidden="true"><span>20</span></div>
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
                disabled={isLoading}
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
                disabled={isLoading}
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
              <input type="checkbox" name="remember" disabled={isLoading} />
              <span>Remember me</span>
            </label>
            <button className="text-button" type="button">Forgot password?</button>
          </div>

          <button className="primary-button" type="submit" disabled={isLoading}>
            <span>{isLoading ? "Opening the Gates…" : "Enter the Realm"}</span>
            <span aria-hidden="true">→</span>
          </button>

          <p
            className={`form-status ${status.kind === "error" ? "error-status" : ""}`}
            aria-live="polite"
          >
            {status.kind === "idle" ? "" : status.message}
          </p>
        </form>

        <div className="divider"><span>or continue with</span></div>
        <div className="social-grid" aria-label="Social sign in options">
          <button className="social-button" type="button">
            <span className="social-icon google-icon" aria-hidden="true">G</span>Google
          </button>
          <button className="social-button" type="button">
            <span className="social-icon discord-icon" aria-hidden="true">◈</span>Discord
          </button>
        </div>

        <p className="signup-copy">
          New adventurer?{" "}
          <Link className="text-button text-link" to="/register">Create an account</Link>
        </p>

        <footer className="card-footer">
          <span aria-hidden="true">◆</span>Your campaign awaits<span aria-hidden="true">◆</span>
        </footer>
      </div>
    </AuthLayout>
  );
}
