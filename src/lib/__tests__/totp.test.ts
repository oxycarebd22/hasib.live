import { describe, it, expect } from "vitest";
import {
  generateTOTPSecret,
  generateTOTP,
  verifyTOTP,
  generateTOTPURI,
} from "@/lib/totp";

describe("TOTP", () => {
  it("generates a base32 secret of correct length", () => {
    const secret = generateTOTPSecret();
    expect(secret).toMatch(/^[A-Z2-7]+$/);
    expect(secret.length).toBe(32);
  });

  it("generates a 6-digit TOTP code", () => {
    const secret = generateTOTPSecret();
    const code = generateTOTP(secret);
    expect(code).toMatch(/^\d{6}$/);
  });

  it("verifies a generated code", () => {
    const secret = generateTOTPSecret();
    const code = generateTOTP(secret);
    expect(verifyTOTP(secret, code)).toBe(true);
  });

  it("rejects an invalid code", () => {
    const secret = generateTOTPSecret();
    expect(verifyTOTP(secret, "000000")).toBe(false);
  });

  it("generates a valid otpauth URI", () => {
    const secret = generateTOTPSecret();
    const uri = generateTOTPURI(secret, "admin@hasib.live");
    expect(uri).toContain("otpauth://totp/");
    expect(uri).toContain(`secret=${secret}`);
    expect(uri).toContain("issuer=hasib.live");
  });
});
