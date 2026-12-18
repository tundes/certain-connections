"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/app/actions/auth";
import { Logo } from "@/app/components/logo";
import { Icon } from "@/app/components/icons";
import type { AdminScope, Role } from "@/types";

const initialState = { message: "" };

export function LoginForm({
  demoEnabled,
  supabaseEnabled,
  initialMessage,
}: {
  demoEnabled: boolean;
  supabaseEnabled: boolean;
  initialMessage: string;
}) {
  const [role, setRole] = useState<Role>("Admin");
  const [scope, setScope] = useState<AdminScope>("National Administrator");
  const [mode, setMode] = useState<"account" | "demo">(
    supabaseEnabled || !demoEnabled ? "account" : "demo",
  );
  const [state, formAction, pending] = useActionState(loginAction, {
    ...initialState,
    message: initialMessage,
  });

  return (
    <main className="auth-screen">
      <section className="auth-brand">
        <div className="brand-content">
          <Logo />
          <div className="auth-illustration" aria-hidden="true">
            <div className="glow glow-one" />
            <div className="glow glow-two" />
            <div className="church-window"><span>†</span></div>
            <div className="people"><i /><i /><i /><i /><i /></div>
          </div>
          <p className="eyebrow light">One church. One community.</p>
          <h1>Connected in faith,<br />wherever you are.</h1>
          <p>Bringing members and churches across the United Kingdom closer together.</p>
        </div>
      </section>
      <section className="auth-panel">
        <div className="mobile-auth-logo"><Logo /></div>
        <div className="auth-card">
          {demoEnabled && supabaseEnabled ? (
            <div className="auth-topline">
              <div className="demo-role-control">
                <span className="demo-mode-label">Sign-in method</span>
                <div className="role-switch" aria-label="Sign-in method">
                  <button data-testid="login-mode-account" className={mode === "account" ? "active" : ""} onClick={() => setMode("account")} type="button">Account</button>
                  <button data-testid="login-mode-demo" className={mode === "demo" ? "active" : ""} onClick={() => setMode("demo")} type="button">Demo</button>
                </div>
              </div>
            </div>
          ) : null}
          {mode === "demo" && demoEnabled && (
            <>
              <div className="auth-topline">
                <div className="demo-role-control">
                  <span className="demo-mode-label">Demo Mode Only</span>
                  <div className="role-switch" aria-label="Demo mode role switch">
                    {(["Member", "Admin"] as Role[]).map((item) => (
                      <button
                        data-testid={item === "Member" ? "login-role-member" : "login-role-admin"}
                        className={role === item ? "active" : ""}
                        key={item}
                        onClick={() => setRole(item)}
                        type="button"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {role === "Admin" && (
                <label className="admin-scope-select login-admin-scope">
                  <span>Administrator role</span>
                  <select data-testid="admin-role-select" value={scope} onChange={(event) => setScope(event.target.value as AdminScope)}>
                    <option>National Administrator</option>
                    <option>Regional Administrator</option>
                    <option>Local Church Administrator</option>
                  </select>
                </label>
              )}
            </>
          )}
          <p className="eyebrow">Welcome back</p>
          <h2>Sign in to your account</h2>
          <p className="subtle">
            {mode === "demo"
              ? "Use the selected demonstration account."
              : "Enter your registered email and password."}
          </p>
          <form action={formAction}>
            <input type="hidden" name="authMode" value={mode} />
            {mode === "demo" && (
              <>
                <input type="hidden" name="role" value={role} />
                <input type="hidden" name="adminScope" value={scope} />
              </>
            )}
            <label className="field">
              <span>Email address <b>*</b></span>
              <input data-testid="login-email" name="email" type="email" placeholder="you@example.org" autoComplete="email" required />
            </label>
            <label className="field">
              <span>Password <b>*</b></span>
              <input data-testid="login-password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" required />
            </label>
            {state?.message && <p role="alert" className="field small">{state.message}</p>}
            <button data-testid="login-submit" className="button button-primary button-full" type="submit" disabled={pending}>
              {pending ? "Signing in..." : "Sign in"} <Icon className="size-[18px]" name="arrow" />
            </button>
          </form>
          <div className="divider"><span>New to Certain Connections?</span></div>
          <a data-testid="create-account-link" className="button button-secondary button-full" href="/register">Create an account</a>
          <p className="privacy-note">
            Your information is handled securely and is only visible to authorised church administrators.
          </p>
        </div>
      </section>
    </main>
  );
}
