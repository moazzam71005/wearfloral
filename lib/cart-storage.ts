import type { CartItem } from "./types";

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
