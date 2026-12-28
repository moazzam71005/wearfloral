import type { Product, ProductFilters } from "./types";
import { soldLast } from "./products";

export function filterProducts(
  products: Product[],
  filters: ProductFilters
): Product[] {
  let result = [...products];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.productCode.toLowerCase().includes(q) ||
        p.volume.toLowerCase().includes(q)
    );
  }

  if (filters.category && filters.category !== "all") {
    result = result.filter((p) => p.category === filters.category);
  }

  if (filters.brands.length > 0) {
    result = result.filter((p) => filters.brands.includes(p.brand));
  }

  result = result.filter(
    (p) =>
      p.discountPrice >= filters.priceRange[0] &&
      p.discountPrice <= filters.priceRange[1]
  );

  switch (filters.sort) {
    case "price-asc":
      result.sort((a, b) => a.discountPrice - b.discountPrice);
      break;
    case "price-desc":
      result.sort((a, b) => b.discountPrice - a.discountPrice);
      break;
    case "newest":
    default:
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
  }

  // Array.sort is stable, so the chosen order is kept within each group.
  return result.sort(soldLast);
}

export const defaultFilters: ProductFilters = {
  search: "",
  brands: [],
  category: "all",
  priceRange: [0, Infinity],
  sort: "newest",
};

export function getRelatedProducts(
  products: Product[],
  product: Product,
  limit = 4
): Product[] {
  return products
    .filter(
      (p) =>
        p.id !== product.id &&
        p.category === product.category &&
        !p.isSold &&
        (product.category === "bedsheet" || p.brand === product.brand)
    )
    .slice(0, limit);
}
