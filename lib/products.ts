import type { Order, OrderStatus, Product } from "./types";

/** Statuses that mean payment is confirmed and the unique piece is taken. */
export const CONFIRMED_STATUSES: readonly OrderStatus[] = [
  "Processing",
  "Shipped",
  "Delivered",
];

export function soldLast(a: Product, b: Product): number {
  return Number(a.isSold) - Number(b.isSold);
}

/**
 * Pieces to put back on the shop when an order is cancelled.
 * A pending order never took its pieces off the shop, and another confirmed
 * order may have bought the same piece, so neither case should relist it.
 */
export function getProductIdsToRelist(order: Order, orders: Order[]): string[] {
  if (!CONFIRMED_STATUSES.includes(order.status)) return [];
  const takenElsewhere = new Set(
    orders
      .filter((o) => o.id !== order.id && CONFIRMED_STATUSES.includes(o.status))
      .flatMap((o) => o.items.map((item) => item.productId))
  );
  return order.items
    .map((item) => item.productId)
    .filter((id) => Boolean(id) && !takenElsewhere.has(id));
}

/** Available items first, sold items at the end (newest first within each group). */
export function sortProductsForDisplay(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    if (a.isSold !== b.isSold) return a.isSold ? 1 : -1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

/**
 * Products marked sold in admin without a matching paid online order. Pending and
 * cancelled orders are not in the revenue figures, so they must not hide a sale here.
 */
export function getOfflineSoldProducts(products: Product[], orders: Order[]): Product[] {
  const soldOnlineIds = new Set(
    orders
      .filter((order) => CONFIRMED_STATUSES.includes(order.status))
      .flatMap((order) => order.items.map((item) => item.productId))
  );
  return products.filter((product) => product.isSold && !soldOnlineIds.has(product.id));
}
