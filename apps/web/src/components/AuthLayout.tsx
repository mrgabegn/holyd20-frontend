import type { ReactNode } from "react";
import { SacredCanvas } from "./SacredCanvas";

type AuthLayoutProps = {
    children: ReactNode;
    labelledBy: string;
};

export function AuthLayout({ children, labelledBy }: AuthLayoutProps) {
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

            <section className="login-panel" aria-labelledby={labelledBy}>
                {children}
            </section>
        </main>
    );
}
