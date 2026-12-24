"use client";

import { useActionState } from "react";
import { submitContactAction } from "@/app/actions/contact";
import type { FormState } from "@/lib/form-state";

const initialState: FormState = {};

export function ContactForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    submitContactAction,
    initialState,
  );

  return (
    <form action={formAction} className="form">
      {state.success ? <div className="alert alert-success">{state.success}</div> : null}
      {state.error ? <div className="alert alert-error">{state.error}</div> : null}

      <div className="grid two">
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className="input"
          />
          {state.fieldErrors?.name ? (
            <span className="field-error">{state.fieldErrors.name[0]}</span>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="input"
          />
          {state.fieldErrors?.email ? (
            <span className="field-error">{state.fieldErrors.email[0]}</span>
          ) : null}
        </div>
      </div>

      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={7}
          className="input textarea"
        />
        {state.fieldErrors?.message ? (
          <span className="field-error">{state.fieldErrors.message[0]}</span>
        ) : null}
      </div>

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}