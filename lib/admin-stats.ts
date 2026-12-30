import type { DashboardStats, Order, OrderStatus, Product } from "./types";
import { getOfflineSaleProfit, getOfflineSaleRevenue } from "./types";
import { CONFIRMED_STATUSES, getOfflineSoldProducts } from "./products";

/** Local calendar day (YYYY-MM-DD), so late-night orders land on the right day. */
function toDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function offlineSaleTotals(products: Product[], orders: Order[]) {
  return getOfflineSoldProducts(products, orders).reduce(
    (acc, product) => ({
      revenue: acc.revenue + getOfflineSaleRevenue(product),
      profit: acc.profit + getOfflineSaleProfit(product),
    }),
    { revenue: 0, profit: 0 }
  );
}

export function getDashboardStats(
  products: Product[],
  orders: Order[]
): DashboardStats {
  const today = toDayKey(new Date());
  const ordersToday = orders.filter(
    (o) => toDayKey(new Date(o.createdAt)) === today
  ).length;

  const completedOrders = orders.filter(
    (o) => o.status === "Delivered" || o.status === "Shipped" || o.status === "Processing"
  );

  const orderRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
  const orderProfit = completedOrders.reduce((sum, order) => {
    const orderProfit = order.items.reduce(
      (itemSum, item) => itemSum + (item.discountPrice - item.purchasePrice),
      0
    );
    return sum + orderProfit;
  }, 0);

  const offline = offlineSaleTotals(products, orders);
  const totalRevenue = orderRevenue + offline.revenue;
  const totalProfit = orderProfit + offline.profit;

  const uniqueCustomers = new Set(
    orders.map((o) => o.customerId).filter((id): id is string => Boolean(id))
  ).size;
  const availablePieces = products.filter((p) => !p.isSold).length;

  return {
    totalRevenue,
    totalProfit,
    ordersToday,
    totalCustomers: uniqueCustomers,
    availablePieces,
  };
}

export function buildRevenueByDate(orders: Order[], products: Product[] = []) {
  const map = new Map<string, { revenue: number; profit: number; orders: number }>();

  orders
    .filter(
      (o) =>
        o.status === "Processing" ||
        o.status === "Shipped" ||
        o.status === "Delivered"
    )
    .forEach((order) => {
      const date = toDayKey(new Date(order.createdAt));
      const current = map.get(date) ?? { revenue: 0, profit: 0, orders: 0 };
      const profit = order.items.reduce(
        (sum, item) => sum + (item.discountPrice - item.purchasePrice),
        0
      );
      map.set(date, {
        revenue: current.revenue + order.total,
        profit: current.profit + profit,
        orders: current.orders + 1,
      });
    });

  getOfflineSoldProducts(products, orders).forEach((product) => {
    const date = toDayKey(new Date(product.createdAt));
    const current = map.get(date) ?? { revenue: 0, profit: 0, orders: 0 };
    map.set(date, {
      revenue: current.revenue + getOfflineSaleRevenue(product),
      profit: current.profit + getOfflineSaleProfit(product),
      orders: current.orders,
    });
  });

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([key, data]) => ({
      date: new Date(`${key}T00:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      ...data,
    }));
}

export function buildRevenueByBrand(orders: Order[], products: Product[] = []) {
  const map = new Map<string, { revenue: number; profit: number }>();

  orders
    .filter(
      (o) =>
        o.status === "Processing" ||
        o.status === "Shipped" ||
        o.status === "Delivered"
    )
    .forEach((order) => {
      order.items.forEach((item) => {
        const current = map.get(item.brand) ?? { revenue: 0, profit: 0 };
        map.set(item.brand, {
          revenue: current.revenue + item.discountPrice,
          profit: current.profit + (item.discountPrice - item.purchasePrice),
        });
      });
    });

  getOfflineSoldProducts(products, orders).forEach((product) => {
    const current = map.get(product.brand) ?? { revenue: 0, profit: 0 };
    map.set(product.brand, {
      revenue: current.revenue + getOfflineSaleRevenue(product),
      profit: current.profit + getOfflineSaleProfit(product),
    });
  });

  return Array.from(map.entries())
    .map(([brand, data]) => ({ brand, ...data }))
    .sort((a, b) => b.revenue - a.revenue);
}

/** Orders and money spent per customer. Only paid orders count as spent. */
export function getCustomerTotals(
  orders: { customerId: string | null; total: number; status: OrderStatus }[]
): Map<string, { count: number; spent: number }> {
  const totals = new Map<string, { count: number; spent: number }>();
  for (const { customerId, total, status } of orders) {
    if (!customerId || status === "Cancelled") continue;
    const current = totals.get(customerId) ?? { count: 0, spent: 0 };
    totals.set(customerId, {
      count: current.count + 1,
      spent: current.spent + (CONFIRMED_STATUSES.includes(status) ? total : 0),
    });
  }
  return totals;
}

export function getOfflineSalesTotals(products: Product[], orders: Order[]) {
  return offlineSaleTotals(products, orders);
}
