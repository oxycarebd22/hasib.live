"use client";

import { useActionState } from "react";
import { enable2FAAction } from "@/app/admin/security/actions";
import { cn } from "@/lib/utils";
import type { FormState } from "@/lib/form-state";

const initialState: FormState = {};

export function Enable2FAForm({
  secret,
  totpUri,
}: {
  secret: string;
  totpUri: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    enable2FAAction,
    initialState,
  );

  // Generate QR code as data URL client-side
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(totpUri)}`;

  return (
    <form action={formAction} className="form">
      {state.error ? <div className="alert alert-error">{state.error}</div> : null}
      {state.success ? <div className="alert alert-success">{state.success}</div> : null}

      <input type="hidden" name="secret" value={secret} />

      <div className="field">
        <label>Scan this QR code with your authenticator app</label>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "1rem",
            background: "#fff",
            borderRadius: "8px",
            marginBottom: "1rem",
          }}
        >
          <img
            src={qrUrl}
            alt="2FA QR Code"
            width={200}
            height={200}
            style={{ display: "block" }}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="secret">Or enter this secret manually</label>
        <input
          id="secret-display"
          type="text"
          readOnly
          value={secret}
          className="input"
          style={{ fontFamily: "monospace", letterSpacing: "0.1em" }}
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
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Verifying…" : "Enable 2FA"}
        </button>
      </div>
    </form>
  );
}
