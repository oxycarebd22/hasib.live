"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/form-state";
import { PasswordStrengthMeter } from "@/components/password-strength-meter";

const initialState: FormState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(loginAction, initialState);
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="form">
      {state.error ? <div className="alert alert-error">{state.error}</div> : null}

      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="input"
          aria-invalid={state.fieldErrors?.email ? true : undefined}
        />
        {state.fieldErrors?.email ? (
          <span className="field-error">{state.fieldErrors.email[0]}</span>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="input"
          aria-invalid={state.fieldErrors?.password ? true : undefined}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordStrengthMeter password={password} />
        {state.fieldErrors?.password ? (
          <span className="field-error">{state.fieldErrors.password[0]}</span>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="totpCode">Two-factor code (if enabled)</label>
        <input
          id="totpCode"
          name="totpCode"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          placeholder="000000"
          className="input"
          style={{ fontFamily: "monospace", letterSpacing: "0.25em" }}
        />
        <span className="hint">Enter your 6-digit authenticator code if 2FA is enabled.</span>
      </div>

      <button type="submit" className="btn btn-primary btn-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
