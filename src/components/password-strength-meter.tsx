"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";

type StrengthLevel = "weak" | "fair" | "good" | "strong";

export function evaluateStrength(password: string): { level: StrengthLevel; score: number; feedback: string[] } {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) score += 1;
  else feedback.push("At least 8 characters");

  if (password.length >= 12) score += 1;

  if (/[a-z]/.test(password)) score += 1;
  else feedback.push("Lowercase letter");

  if (/[A-Z]/.test(password)) score += 1;
  else feedback.push("Uppercase letter");

  if (/[0-9]/.test(password)) score += 1;
  else feedback.push("Number");

  if (/[^a-zA-Z0-9]/.test(password)) score += 1;
  else feedback.push("Special character");

  const level: StrengthLevel =
    score <= 2 ? "weak" : score <= 3 ? "fair" : score <= 4 ? "good" : "strong";

  return { level, score, feedback };
}

const levelColors: Record<StrengthLevel, string> = {
  weak: "var(--danger)",
  fair: "var(--warning)",
  good: "var(--accent-2)",
  strong: "var(--success)",
};

const levelLabels: Record<StrengthLevel, string> = {
  weak: "Weak",
  fair: "Fair",
  good: "Good",
  strong: "Strong",
};

export function PasswordStrengthMeter({
  password,
  className,
}: {
  password: string;
  className?: string;
}) {
  const { level, score, feedback } = evaluateStrength(password);

  if (!password) return null;

  return (
    <div className={cn("password-strength", className)} style={{ marginTop: "0.5rem" }}>
      <div
        style={{
          display: "flex",
          gap: "4px",
          marginBottom: "0.25rem",
        }}
      >
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: "4px",
              borderRadius: "2px",
              background: i <= score ? levelColors[level] : "var(--border)",
              transition: "background 0.2s",
            }}
          />
        ))}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "0.78rem",
        }}
      >
        <span style={{ color: levelColors[level], fontWeight: 600 }}>
          {levelLabels[level]}
        </span>
        {feedback.length > 0 && (
          <span style={{ color: "var(--muted)" }}>
            Missing: {feedback.join(", ")}
          </span>
        )}
      </div>
    </div>
  );
}

export function usePasswordStrength() {
  const [password, setPassword] = useState("");

  const handleChange = useCallback((value: string) => {
    setPassword(value);
  }, []);

  return { password, setPassword: handleChange };
}
