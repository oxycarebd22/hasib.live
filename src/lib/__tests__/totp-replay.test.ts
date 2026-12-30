import { describe, it, expect } from "vitest";
import {
  generateTOTP,
  generateTOTPSecret,
  verifyTOTPStep,
} from "@/lib/totp";

describe("verifyTOTPStep", () => {
  it("returns the current time-step for a valid generated code", () => {
    const secret = generateTOTPSecret();
    const code = generateTOTP(secret);
    const step = verifyTOTPStep(secret, code);
    expect(typeof step).toBe("number");
    expect(Number.isFinite(step)).toBe(true);
    expect(step).toBeGreaterThanOrEqual(0);
  });

  it("returns null for an invalid token", () => {
    const secret = generateTOTPSecret();
    expect(verifyTOTPStep(secret, "000000")).toBeNull();
  });

  it("returns the same step for the same code at the same step (deterministic)", () => {
    const secret = generateTOTPSecret();
    const code = generateTOTP(secret);
    const first = verifyTOTPStep(secret, code);
    const second = verifyTOTPStep(secret, code);
    expect(first).toEqual(second);
    expect(typeof first).toBe("number");
  });
});
