"use client";

import { useActionState } from "react";
import { disable2FAAction } from "@/app/admin/security/actions";
import { ServerToast } from "@/components/server-toast";
import type { FormState } from "@/lib/form-state";

const initialState: FormState = {};

export function Disable2FAForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    disable2FAAction,
    initialState,
  );

  return (
    <form action={formAction} className="form">
      <ServerToast state={state} />
      {state.error ? <div className="alert alert-error">{state.error}</div> : null}
      {state.success ? <div className="alert alert-success">{state.success}</div> : null}

      <div className="field">
        <label htmlFor="password">Current password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="input"
        />
      </div>

      <div className="field">
        <label htmlFor="code">Verification code</label>
        <input
          id="code"
          name="code"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={6}
          placeholder="000000"
          required
          className="input"
          style={{ fontFamily: "monospace", fontSize: "1.5rem", letterSpacing: "0.5em", textAlign: "center" }}
        />
        <span className="hint">Enter the 6-digit code from your authenticator app.</span>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-danger" disabled={pending}>
          {pending ? "Disabling…" : "Disable 2FA"}
        </button>
      </div>
    </form>
  );
}
