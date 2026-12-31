import { describe, expect, it } from "vitest";
import { buildUploadPath } from "@/lib/upload-path";

describe("buildUploadPath", () => {
  it.each([
    ["WF-001", "photo.JPG", "WF-001-1.jpg"],
    ["WF 12/A", "front.webp", "WF-12-A-1.webp"],
    ["Bareezé #4", "a.b.png", "Bareez-4-1.png"],
    ["WF-2", "no extension", "WF-2-1.jpg"],
    ["  ", "x.png", "photo-1.png"],
  ])("names %j / %j as %s", (prefix, file, expected) => {
    expect(buildUploadPath(prefix, file, 1)).toBe(expected);
  });
});
