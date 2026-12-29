"use client";

import { useState } from "react";
import Link from "next/link";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center p-4 rounded-lg border border-border bg-surface">
        <svg className="w-8 h-8 text-success mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <p className="text-sm font-medium text-success">Subscribed!</p>
        <p className="text-xs text-muted mt-1">Thanks for joining our newsletter.</p>
      </div>
    );
  }

  return (
    <div className="card p-4">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-foreground">Subscribe to updates</p>
        <p className="text-xs text-muted">Get new posts delivered to your inbox.</p>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1 input"
            aria-label="Email"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="btn btn-primary btn-small"
          >
            {status === "loading" ? "Subscribing…" : "Subscribe"}
          </button>
        </form>
        {status === "error" && (
          <p className="text-xs text-danger">Failed to subscribe. Please try again.</p>
        )}
      </div>
    </div>
  );
}
