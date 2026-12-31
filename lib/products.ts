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
 * Pieces to put back on the shop when an order stops being confirmed.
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

/**
 * Stock changes that go with moving an order to a new status. Leaving a paid
 * status, whether to Cancelled or back to Pending, frees the pieces again.
 */
export function getStockChanges(
  order: Order,
  nextStatus: OrderStatus,
  orders: Order[]
): { markSold: string[]; relist: string[] } {
  if (CONFIRMED_STATUSES.includes(nextStatus)) {
    // Pieces deleted from the shop have no product id left on the order.
    return { markSold: order.items.map((item) => item.productId).filter(Boolean), relist: [] };
  }
  return { markSold: [], relist: getProductIdsToRelist(order, orders) };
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

/** Postgres reports a repeated unique value, here the product ID, with code 23505. */
export function describeSaveError(
  error: { code?: string; message: string },
  productCode: string
): string {
  if (error.code === "23505") {
    return `Product ID "${productCode}" is already used by another piece.`;
  }
  return error.message || "Failed to save product";
}
