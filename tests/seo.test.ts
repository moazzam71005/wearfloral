import { describe, expect, it } from "vitest";
import {
  SITE_URL,
  absoluteUrl,
  buildPageMetadata,
  productJsonLd,
  serialiseJsonLd,
} from "@/lib/seo";
import { makeProduct } from "./factories";

describe("absoluteUrl", () => {
  it("adds the site address to paths and leaves full links alone", () => {
    expect(absoluteUrl("/shop")).toBe(`${SITE_URL}/shop`);
    expect(absoluteUrl("shop")).toBe(`${SITE_URL}/shop`);
    expect(absoluteUrl("https://img.test/a.jpg")).toBe("https://img.test/a.jpg");
  });
});

describe("buildPageMetadata", () => {
  it("keeps private pages out of search results", () => {
    expect(buildPageMetadata({ title: "Cart", noIndex: true }).robots).toEqual({
      index: false,
      follow: false,
    });
    expect(buildPageMetadata({ title: "Shop" }).robots).toEqual({ index: true, follow: true });
  });
});

describe("productJsonLd", () => {
  it("tells Google the selling price and stock of an available piece", () => {
    expect(productJsonLd(makeProduct()).offers).toMatchObject({
      price: 4500,
      priceCurrency: "PKR",
      availability: "https://schema.org/InStock",
    });
  });

  it("matches the price shown on the page once a piece is sold", () => {
    expect(productJsonLd(makeProduct({ isSold: true })).offers).toMatchObject({
      price: 6000,
      availability: "https://schema.org/OutOfStock",
    });
  });
});

describe("serialiseJsonLd", () => {
  it("cannot close the script tag, and still reads back the same", () => {
    const data = { name: "Lawn </script><script>alert(1)</script>" };
    const text = serialiseJsonLd(data);
    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual(data);
  });
});
