import { describe, expect, it } from "vitest";
import { calcShippingFee } from "@/lib/shipping";
import { calcDiscountPercent, getStorefrontPrice } from "@/lib/types";
import { SHIPPING_FEE } from "@/lib/constants";
import { makeProduct } from "./factories";

describe("pricing", () => {
  it("charges one flat shipping fee, and nothing for an empty cart", () => {
    expect(calcShippingFee(0)).toBe(0);
    expect(calcShippingFee(1)).toBe(SHIPPING_FEE);
    expect(calcShippingFee(5)).toBe(SHIPPING_FEE);
  });

  it("rounds the discount and never shows a negative one", () => {
    expect(calcDiscountPercent(6000, 4500)).toBe(25);
    expect(calcDiscountPercent(4500, 6000)).toBe(0);
    expect(calcDiscountPercent(0, 0)).toBe(0);
  });

  it("shows the full price once a piece is sold", () => {
    expect(getStorefrontPrice(makeProduct())).toBe(4500);
    expect(getStorefrontPrice(makeProduct({ isSold: true }))).toBe(6000);
  });
});
