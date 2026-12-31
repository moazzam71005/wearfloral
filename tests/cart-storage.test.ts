import { describe, expect, it } from "vitest";
import { parseCart, withCurrentDetails } from "@/lib/cart-storage";
import { makeProduct } from "./factories";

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

describe("withCurrentDetails", () => {
  it("uses the price the piece has now, not when it was added", () => {
    const [updated] = withCurrentDetails([item], [makeProduct({ discountPrice: 3900 })]);
    expect(updated).toMatchObject({ productId: "p1", discountPrice: 3900 });
  });

  it("keeps the saved details while products are loading or the piece is gone", () => {
    expect(withCurrentDetails([item], [])).toEqual([item]);
  });
});
