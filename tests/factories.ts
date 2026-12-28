import type { Order, OrderItem, OrderStatus, Product } from "@/lib/types";

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "p1",
    productCode: "WF-1",
    name: "Printed lawn",
    brand: "Sapphire",
    volume: "3 Piece",
    description: "",
    imagePath: "",
    imageUrl: "",
    imagePaths: [],
    imageUrls: [],
    thumbnailIndex: 0,
    displayPrice: 6000,
    discountPrice: 4500,
    purchasePrice: 3000,
    isSold: false,
    category: "fabric",
    createdAt: "2026-08-01T10:00:00Z",
    ...overrides,
  };
}

export function makeOrder(
  id: string,
  status: OrderStatus,
  productIds: string[] = [],
  overrides: Partial<Order> = {}
): Order {
  const items: OrderItem[] = productIds.map((productId) => ({
    productId,
    name: productId,
    imageUrl: "",
    brand: "Sapphire",
    volume: "3 Piece",
    displayPrice: 6000,
    discountPrice: 4500,
    purchasePrice: 3000,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.discountPrice, 0);
  return {
    id,
    customerId: null,
    customerName: "Test",
    customerEmail: "test@example.com",
    customerPhone: "0300-1234567",
    shippingAddress: "House 1, Street 1",
    city: "Lahore",
    items,
    subtotal,
    shipping: 250,
    total: subtotal + 250,
    status,
    createdAt: "2026-08-01T10:00:00Z",
    updatedAt: "2026-08-01T10:00:00Z",
    ...overrides,
  };
}
