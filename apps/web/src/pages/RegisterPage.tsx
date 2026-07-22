import { FormEvent, useId, useState } from "react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";

type RegisterStatus =
    | { kind: "idle" }
    | { kind: "error"; message: string }
    | { kind: "success"; message: string };

export function RegisterPage() {
    const displayNameId = useId();
    const emailId = useId();
    const passwordId = useId();
    const confirmPasswordId = useId();
    const passwordHelpId = useId();
    const confirmErrorId = useId();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [status, setStatus] = useState<RegisterStatus>({ kind: "idle" });

    const passwordsDoNotMatch =
        confirmPassword.length > 0 && password !== confirmPassword;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (password !== confirmPassword) {
            setStatus({ kind: "error", message: "Your passwords do not match." });
            return;
        }

        setStatus({
            kind: "success",
            message: "Your registration form is valid. Account creation will connect to the API next.",
        });
    };

    return (
        <AuthLayout labelledBy="register-heading">
            <div className="login-card register-card">
                <Link className="back-link" to="/login">
                    <span aria-hidden="true">←</span>
                    Back to sign in
                </Link>

                <header className="card-header register-header">
                    <div className="mini-mark" aria-hidden="true">
                        <span>20</span>
                    </div>
                    <div>
                        <p className="card-kicker">Begin your chronicle</p>
                        <h2 id="register-heading">Create your account</h2>
                    </div>
                </header>

                <p className="card-intro register-intro">
                    Choose the name your party will know and prepare to enter the realm.
                </p>

                <form className="login-form register-form" onSubmit={handleSubmit}>
                    <div className="field-group">
                        <label htmlFor={displayNameId}>Adventurer name</label>
                        <div className="input-shell">
                            <span className="field-icon" aria-hidden="true">◆</span>
                            <input
                                id={displayNameId}
                                name="displayName"
                                type="text"
                                autoComplete="nickname"
                                placeholder="How should your party call you?"
                                minLength={3}
                                maxLength={32}
                                required
                            />
                        </div>
                        <p className="field-hint">3–32 characters. You can change this later.</p>
                    </div>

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
                                autoComplete="new-password"
                                placeholder="Create a secure password"
                                minLength={8}
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    setStatus({ kind: "idle" });
                                }}
                                aria-describedby={passwordHelpId}
                                required
                            />
                            <button
                                className="password-toggle"
                                type="button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                        <p className="field-hint" id={passwordHelpId}>
                            Use at least 8 characters.
                        </p>
                    </div>

                    <div className="field-group">
                        <label htmlFor={confirmPasswordId}>Confirm password</label>
                        <div className="input-shell" data-invalid={passwordsDoNotMatch || undefined}>
                            <span className="field-icon key-icon" aria-hidden="true">✦</span>
                            <input
                                id={confirmPasswordId}
                                name="confirmPassword"
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                placeholder="Repeat your password"
                                minLength={8}
                                value={confirmPassword}
                                onChange={(event) => {
                                    setConfirmPassword(event.target.value);
                                    setStatus({ kind: "idle" });
                                }}
                                aria-invalid={passwordsDoNotMatch}
                                aria-describedby={passwordsDoNotMatch ? confirmErrorId : undefined}
                                required
                            />
                        </div>
                        {passwordsDoNotMatch ? (
                            <p className="field-error" id={confirmErrorId}>Passwords must match.</p>
                        ) : null}
                    </div>

                    <label className="checkbox-label terms-label">
                        <input type="checkbox" name="termsAccepted" required />
                        <span>
              I accept the <button className="inline-button" type="button">Terms of Service</button>
                            {" "}and <button className="inline-button" type="button">Privacy Policy</button>.
            </span>
                    </label>

                    <button className="primary-button" type="submit">
                        <span>Create Your Account</span>
                        <span aria-hidden="true">→</span>
                    </button>

                    <p
                        className={`form-status ${status.kind === "error" ? "error-status" : ""}`}
                        aria-live="polite"
                    >
                        {status.kind === "idle" ? "" : status.message}
                    </p>
                </form>

                <p className="signup-copy register-signin-copy">
                    Already have an account?{" "}
                    <Link className="text-button text-link" to="/login">
                        Sign in
                    </Link>
                </p>

                <footer className="card-footer">
                    <span aria-hidden="true">◆</span>
                    A new chronicle begins
                    <span aria-hidden="true">◆</span>
                </footer>
            </div>
        </AuthLayout>
    );
}