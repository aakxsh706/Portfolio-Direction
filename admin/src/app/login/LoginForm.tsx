"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, undefined);
  return (
    <form action={action} className="login-card">
      <label className="field">
        <span className="hud muted">Password</span>
        <input name="password" type="password" autoComplete="current-password" required autoFocus maxLength={256} aria-invalid={!!state?.error} aria-describedby={state?.error ? "login-error" : undefined} />
      </label>
      {state?.error && (
        <p id="login-error" className="error-text" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn-solid" disabled={pending} style={{ justifyContent: "center" }}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}
