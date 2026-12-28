import { describe, expect, it } from "vitest";
import { defaultFilters, filterProducts, getRelatedProducts } from "@/lib/filters";
import { makeProduct } from "./factories";

const products = [
  makeProduct({ id: "sold-new", isSold: true, createdAt: "2026-08-09T00:00:00Z", discountPrice: 1000 }),
  makeProduct({ id: "cheap", createdAt: "2026-08-01T00:00:00Z", discountPrice: 2000 }),
  makeProduct({ id: "luxury", brand: "Maria B", createdAt: "2026-08-05T00:00:00Z", discountPrice: 62000 }),
  makeProduct({ id: "sheet", category: "bedsheet", name: "King floral", createdAt: "2026-08-03T00:00:00Z", discountPrice: 3000 }),
];
const ids = (list: { id: string }[]) => list.map((p) => p.id);

describe("filterProducts", () => {
  it("shows newest first with sold pieces last", () => {
    expect(ids(filterProducts(products, defaultFilters))).toEqual([
      "luxury", "sheet", "cheap", "sold-new",
    ]);
  });

  it("keeps sold pieces last when sorting by price", () => {
    expect(ids(filterProducts(products, { ...defaultFilters, sort: "price-asc" }))).toEqual([
      "cheap", "sheet", "luxury", "sold-new",
    ]);
  });

  it("does not hide expensive pieces unless a maximum is set", () => {
    expect(ids(filterProducts(products, defaultFilters))).toContain("luxury");
    expect(
      ids(filterProducts(products, { ...defaultFilters, priceRange: [0, 50000] }))
    ).not.toContain("luxury");
  });

  it("combines search, brand and category", () => {
    expect(ids(filterProducts(products, { ...defaultFilters, search: "KING" }))).toEqual(["sheet"]);
    expect(ids(filterProducts(products, { ...defaultFilters, brands: ["Maria B"] }))).toEqual(["luxury"]);
    expect(ids(filterProducts(products, { ...defaultFilters, category: "bedsheet" }))).toEqual(["sheet"]);
  });
});

describe("getRelatedProducts", () => {
  it("suggests available pieces from the same brand and category", () => {
    const other = makeProduct({ id: "other" });
    expect(ids(getRelatedProducts([...products, other], products[1]))).toEqual(["other"]);
  });
});
