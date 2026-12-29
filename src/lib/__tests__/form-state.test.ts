import { describe, it, expect } from "vitest";
import { fieldErrorsFromIssues } from "@/lib/form-state";

describe("fieldErrorsFromIssues", () => {
  it("groups issues by field path", () => {
    const issues = [
      { path: ["email"], message: "Invalid email" },
      { path: ["email"], message: "Email is required" },
      { path: ["password"], message: "Too short" },
    ];
    const errors = fieldErrorsFromIssues(issues);
    expect(errors.email).toEqual(["Invalid email", "Email is required"]);
    expect(errors.password).toEqual(["Too short"]);
  });

  it("uses _form for issues with no path", () => {
    const issues = [{ path: [], message: "Something went wrong" }];
    const errors = fieldErrorsFromIssues(issues);
    expect(errors._form).toEqual(["Something went wrong"]);
  });
});
