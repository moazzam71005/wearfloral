import { describe, expect, it } from "vitest";
import { formatAuthError, isEmailVerified } from "@/lib/auth-errors";

describe("formatAuthError", () => {
  it.each([
    ["Invalid login credentials", /incorrect email or password/i],
    ["Email not confirmed", /verify your email/i],
    ["User already registered", /already exists/i],
    ["email rate limit exceeded", /too many attempts/i],
    ["JWT expired", /sign in again/i],
    ["new row violates row-level security policy", /sign in again/i],
  ])("explains %j in plain words", (message, expected) => {
    expect(formatAuthError(message)).toMatch(expected);
  });

  it("passes other messages through and never returns an empty one", () => {
    expect(formatAuthError("Password is too weak")).toBe("Password is too weak");
    expect(formatAuthError("Redirect URLs are invalid")).toBe("Redirect URLs are invalid");
    expect(formatAuthError("")).toMatch(/something went wrong/i);
  });
});

describe("isEmailVerified", () => {
  it("needs a confirmation date", () => {
    expect(isEmailVerified({ email_confirmed_at: "2026-08-01T10:00:00Z" })).toBe(true);
    expect(isEmailVerified({ email_confirmed_at: null })).toBe(false);
    expect(isEmailVerified(null)).toBe(false);
  });
});
