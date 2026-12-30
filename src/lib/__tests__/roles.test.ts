import { describe, it, expect } from "vitest";
import { hasPermission, DEFAULT_ROLES } from "@/lib/roles";

describe("hasPermission", () => {
  it("null role → false", async () => {
    expect(await hasPermission(null, "posts:read")).toBe(false);
  });
  it("role with ['*'] → true for any permission", async () => {
    expect(await hasPermission({ permissions: ["*"] } as any, "posts:read")).toBe(true);
    expect(await hasPermission({ permissions: ["*"] } as any, "posts:write")).toBe(true);
  });
  it("role with ['posts:read'] → true/false", async () => {
    const role = { permissions: ["posts:read"] } as any;
    expect(await hasPermission(role, "posts:read")).toBe(true);
    expect(await hasPermission(role, "posts:write")).toBe(false);
  });
  it("permissions not an array → false", async () => {
    expect(await hasPermission({ permissions: "x" } as any, "posts:read")).toBe(false);
  });
});

describe("DEFAULT_ROLES", () => {
  it("includes super_admin with ['*']", () => {
    const r = DEFAULT_ROLES.find((x) => x.name === "super_admin");
    expect(r).toBeDefined();
    expect(r!.permissions).toEqual(["*"]);
  });
});
