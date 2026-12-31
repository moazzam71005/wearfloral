import { describe, expect, it } from "vitest";
import { isAdminUser } from "@/lib/admin-role";

describe("isAdminUser", () => {
  it("accepts both ways of marking the owner", () => {
    expect(isAdminUser({ app_metadata: { role: "admin" }, user_metadata: {} })).toBe(true);
    expect(isAdminUser({ app_metadata: {}, user_metadata: { is_admin: true } })).toBe(true);
  });

  it("rejects customers and lookalike values", () => {
    expect(isAdminUser({ app_metadata: {}, user_metadata: {} })).toBe(false);
    expect(isAdminUser({ app_metadata: { role: "customer" }, user_metadata: {} })).toBe(false);
    expect(isAdminUser({ app_metadata: {}, user_metadata: { is_admin: "true" } })).toBe(false);
  });
});
