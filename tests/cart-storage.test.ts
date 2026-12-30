import { describe, expect, it } from "vitest";
import { parseCart } from "@/lib/cart-storage";

const item = {
  productId: "p1",
  name: "Printed lawn",
  imageUrl: "/p1.jpg",
  discountPrice: 4500,
  displayPrice: 6000,
};

describe("parseCart", () => {
  it("restores a saved cart", () => {
    expect(parseCart(JSON.stringify([item]))).toEqual([item]);
  });

  it.each([null, "", "not json", "null", "{}", '"text"'])("starts empty for %j", (stored) => {
    expect(parseCart(stored)).toEqual([]);
  });

  it("drops damaged items and keeps the rest", () => {
    const noPrice = { ...item, productId: "p2", discountPrice: null };
    expect(parseCart(JSON.stringify([null, noPrice, item]))).toEqual([item]);
  });
});
