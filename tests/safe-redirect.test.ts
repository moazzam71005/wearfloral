import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/safe-redirect";

describe("safeNextPath", () => {
  it("keeps paths on this site", () => {
    expect(safeNextPath("/account")).toBe("/account");
    expect(safeNextPath("/shop?brand=Gul%20Ahmed#top")).toBe("/shop?brand=Gul%20Ahmed#top");
  });

  it.each([null, "", "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "javascript:alert(1)"])(
    "falls back to home for %j",
    (next) => {
      expect(safeNextPath(next)).toBe("/");
    }
  );
});
