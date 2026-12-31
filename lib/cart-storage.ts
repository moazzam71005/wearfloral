import type { CartItem, Product } from "./types";

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === "string" &&
    typeof item.name === "string" &&
    typeof item.imageUrl === "string" &&
    Number.isFinite(item.discountPrice) &&
    Number.isFinite(item.displayPrice)
  );
}

/** Read a saved cart, dropping anything damaged so it cannot break every page. */
export function parseCart(stored: string | null): CartItem[] {
  if (!stored) return [];
  try {
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

/** Carts are kept between visits, so show today's name, photo and price for each piece. */
export function withCurrentDetails(items: CartItem[], products: Product[]): CartItem[] {
  const byId = new Map(products.map((product) => [product.id, product]));
  return items.map((item) => {
    const product = byId.get(item.productId);
    if (!product) return item;
    return {
      productId: item.productId,
      name: product.name,
      imageUrl: product.imageUrl,
      discountPrice: product.discountPrice,
      displayPrice: product.displayPrice,
    };
  });
}
