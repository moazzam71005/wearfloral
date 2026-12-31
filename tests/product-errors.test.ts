import { describe, expect, it } from "vitest";
import { describeSaveError } from "@/lib/products";

describe("describeSaveError", () => {
  it("names the product ID when it is already taken", () => {
    const error = { code: "23505", message: "duplicate key value violates unique constraint" };
    expect(describeSaveError(error, "WF-1")).toBe(
      'Product ID "WF-1" is already used by another piece.'
    );
  });

  it("keeps other messages and never returns an empty one", () => {
    expect(describeSaveError({ message: "Network down" }, "WF-1")).toBe("Network down");
    expect(describeSaveError({ message: "" }, "WF-1")).toBe("Failed to save product");
  });
});
