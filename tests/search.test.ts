import { describe, expect, it } from "vitest";
import { matchesSearch } from "@/lib/search";

const fields = ["Printed lawn", "Bareezé", "WF-101", "3 Piece"];

describe("matchesSearch", () => {
  it.each(["bareeze", "BAREEZÉ", "  lawn ", "bareeze lawn", "lawn printed", "wf-101", ""])(
    "finds the piece for %j",
    (query) => expect(matchesSearch(fields, query)).toBe(true)
  );

  it("needs every word to match", () => {
    expect(matchesSearch(fields, "bareeze khaddar")).toBe(false);
  });
});
