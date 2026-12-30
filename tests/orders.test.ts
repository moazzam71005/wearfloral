import { describe, expect, it } from "vitest";
import {
  buildRevenueByBrand,
  buildRevenueByDate,
  getCustomerTotals,
  getDashboardStats,
} from "@/lib/admin-stats";
import {
  getOfflineSoldProducts,
  getProductIdsToRelist,
  getStockChanges,
} from "@/lib/products";
import { makeOrder, makeProduct } from "./factories";

describe("getProductIdsToRelist", () => {
  it("relists the pieces of a confirmed order", () => {
    const order = makeOrder("A", "Processing", ["p1", "p2"]);
    expect(getProductIdsToRelist(order, [order])).toEqual(["p1", "p2"]);
  });

  it("does not relist a piece another customer already paid for", () => {
    const paid = makeOrder("A", "Shipped", ["p1"]);
    const unpaid = makeOrder("B", "Pending", ["p1"]);
    const alsoConfirmed = makeOrder("C", "Processing", ["p1", "p2"]);
    expect(getProductIdsToRelist(unpaid, [paid, unpaid])).toEqual([]);
    expect(getProductIdsToRelist(alsoConfirmed, [paid, alsoConfirmed])).toEqual(["p2"]);
  });
});

describe("getStockChanges", () => {
  it.each(["Processing", "Shipped", "Delivered"] as const)("marks pieces sold on %s", (status) => {
    const order = makeOrder("A", "Pending", ["p1", "p2"]);
    expect(getStockChanges(order, status, [order])).toEqual({ markSold: ["p1", "p2"], relist: [] });
  });

  it.each(["Pending", "Cancelled"] as const)("frees pieces when a paid order goes to %s", (status) => {
    const order = makeOrder("A", "Processing", ["p1"]);
    expect(getStockChanges(order, status, [order])).toEqual({ markSold: [], relist: ["p1"] });
  });

  it("changes nothing when an unpaid order is cancelled", () => {
    const order = makeOrder("A", "Pending", ["p1"]);
    expect(getStockChanges(order, "Cancelled", [order])).toEqual({ markSold: [], relist: [] });
  });

  it("skips pieces that were deleted from the shop", () => {
    const order = makeOrder("A", "Pending", ["", "p2"]);
    expect(getStockChanges(order, "Processing", [order]).markSold).toEqual(["p2"]);
  });
});

describe("getOfflineSoldProducts", () => {
  const sold = makeProduct({ isSold: true });

  it("counts a sold piece once when it was paid for online", () => {
    expect(getOfflineSoldProducts([sold], [makeOrder("A", "Delivered", ["p1"])])).toEqual([]);
  });

  it.each(["Pending", "Cancelled"] as const)(
    "still counts an in-store sale when the piece also has a %s order",
    (status) => {
      const orders = [makeOrder("A", status, ["p1"])];
      expect(getOfflineSoldProducts([sold], orders)).toEqual([sold]);
      expect(getDashboardStats([sold], orders).totalRevenue).toBe(4500);
    }
  );
});

describe("admin stats", () => {
  it("charts the latest 14 days, oldest to newest", () => {
    // Supabase returns orders newest first.
    const orders = Array.from({ length: 20 }, (_, i) =>
      makeOrder(`O${i}`, "Delivered", ["p1"], {
        createdAt: new Date(2026, 7, 20 - i, 12).toISOString(),
      })
    );
    const dates = buildRevenueByDate(orders).map((point) => point.date);
    expect(dates).toHaveLength(14);
    expect(dates[0]).toBe("Aug 7");
    expect(dates[13]).toBe("Aug 20");
  });

  it("counts today by local time and ignores unpaid orders in revenue", () => {
    const justAfterMidnight = new Date();
    justAfterMidnight.setHours(0, 5, 0, 0);
    const orders = [
      makeOrder("A", "Pending", ["p1"], { createdAt: justAfterMidnight.toISOString() }),
      makeOrder("B", "Delivered", ["p2"]),
    ];
    const stats = getDashboardStats([makeProduct()], orders);
    expect(stats.ordersToday).toBe(1);
    expect(stats.totalRevenue).toBe(4750);
    expect(stats.totalProfit).toBe(1500);
    expect(stats.availablePieces).toBe(1);
  });
});

describe("getCustomerTotals", () => {
  it("counts open orders but only adds paid ones to the money spent", () => {
    const by = { customerId: "c1" };
    const totals = getCustomerTotals([
      makeOrder("A", "Delivered", ["p1"], by),
      makeOrder("B", "Pending", ["p2"], by),
      makeOrder("C", "Cancelled", ["p3"], by),
      makeOrder("D", "Delivered", ["p4"]), // guest
    ]);
    expect(Array.from(totals)).toEqual([["c1", { count: 2, spent: 4750 }]]);
  });
});

describe("buildRevenueByBrand", () => {
  it("adds online and in-store sales, highest brand first", () => {
    const inStore = makeProduct({ id: "p9", brand: "Khaadi", isSold: true, discountPrice: 9000 });
    const orders = [
      makeOrder("A", "Shipped", ["p1"]),
      makeOrder("B", "Pending", ["p2"]),
    ];
    expect(buildRevenueByBrand(orders, [inStore])).toEqual([
      { brand: "Khaadi", revenue: 9000, profit: 6000 },
      { brand: "Sapphire", revenue: 4500, profit: 1500 },
    ]);
  });
});
