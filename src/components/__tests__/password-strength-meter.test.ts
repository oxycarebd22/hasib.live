import { describe, it, expect } from "vitest";
import { evaluateStrength } from "@/components/password-strength-meter";

describe("evaluateStrength", () => {
  it("returns weak for empty password", () => {
    const result = evaluateStrength("");
    expect(result.level).toBe("weak");
    expect(result.score).toBe(0);
  });

  it("returns weak for short simple password", () => {
    const result = evaluateStrength("abc");
    expect(result.level).toBe("weak");
    expect(result.feedback).toContain("At least 8 characters");
  });

  it("returns strong for complex password", () => {
    const result = evaluateStrength("MyStr0ng!Pass#2024");
    expect(result.level).toBe("strong");
    expect(result.score).toBe(6);
    expect(result.feedback).toEqual([]);
  });

  it("returns good for medium password", () => {
    const result = evaluateStrength("Password1");
    expect(result.level).toBe("good");
    expect(result.feedback).toContain("Special character");
  });

  it("provides feedback for missing requirements", () => {
    const result = evaluateStrength("password");
    expect(result.feedback).toContain("Uppercase letter");
    expect(result.feedback).toContain("Number");
    expect(result.feedback).toContain("Special character");
  });
});
