import { beforeAll, describe, expect, it, vi } from "vitest";
import type { DbProduct } from "@/lib/db-mappers";

const row: DbProduct = {
  id: "p1",
  product_code: "WF-1",
  name: "Printed lawn",
  brand: "Sapphire",
  volume: "3 Piece",
  description: "",
  image_path: "https://img.test/a.jpg",
  image_paths: ["https://img.test/a.jpg", "https://img.test/b.jpg"],
  thumbnail_index: 1,
  display_price: 6000,
  discount_price: 4500,
  purchase_price: 3000,
  is_sold: false,
  category: "fabric",
  created_at: "2026-08-01T10:00:00Z",
};

let mapDbProduct: typeof import("@/lib/db-mappers").mapDbProduct;
let mapDbOrder: typeof import("@/lib/db-mappers").mapDbOrder;
let mapDbReview: typeof import("@/lib/db-mappers").mapDbReview;
let productToDb: typeof import("@/lib/db-mappers").productToDb;

beforeAll(async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.test");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "test");
  ({ mapDbOrder, mapDbProduct, mapDbReview, productToDb } = await import("@/lib/db-mappers"));
});

describe("mapDbProduct", () => {
  it("uses the chosen thumbnail as the main photo", () => {
    expect(mapDbProduct(row).imageUrl).toBe("https://img.test/b.jpg");
  });

  it("falls back to a valid photo when the thumbnail number is out of range", () => {
    expect(mapDbProduct({ ...row, thumbnail_index: 9 }).imageUrl).toBe("https://img.test/b.jpg");
    expect(mapDbProduct({ ...row, thumbnail_index: -1 }).imageUrl).toBe("https://img.test/a.jpg");
  });

  it("supports older rows with one photo, and rows with none", () => {
    expect(mapDbProduct({ ...row, image_paths: null }).imagePaths).toEqual([row.image_path]);
    expect(mapDbProduct({ ...row, image_paths: [], image_path: "" }).imageUrl).toBe(
      "/placeholder-product.svg"
    );
  });

  it("builds public storage links for uploaded photos", () => {
    const product = mapDbProduct({ ...row, image_paths: ["WF-1.jpg"], thumbnail_index: 0 });
    expect(product.imageUrl).toBe(
      "https://project.test/storage/v1/object/public/product-images/WF-1.jpg"
    );
  });

  it("reads numeric prices sent as text", () => {
    const text = "4500.00" as unknown as number;
    expect(mapDbProduct({ ...row, discount_price: text }).discountPrice).toBe(4500);
  });
});

describe("productToDb", () => {
  it("round-trips a product without changing it", () => {
    const saved = productToDb(mapDbProduct(row));
    expect({ id: row.id, created_at: row.created_at, ...saved }).toEqual({
      ...row,
      image_path: "https://img.test/b.jpg",
    });
  });
});

describe("mapDbOrder", () => {
  const order = {
    id: "ORD-1",
    customer_id: null,
    customer_name: "Buyer",
    subtotal: "4500.00",
    shipping_fee: "250.00",
    total: "4750.00",
    status: "Pending",
  };

  it("reads a guest order with numeric totals", () => {
    const items = [{ product_id: "p1", name: "Lawn", discount_price: "4500.00" }];
    const mapped = mapDbOrder({ ...order, order_items: items });
    expect(mapped).toMatchObject({ customerId: null, shipping: 250, total: 4750 });
    expect(mapped.items[0]).toMatchObject({ productId: "p1", discountPrice: 4500, brand: "" });
  });

  it("gives an order without items an empty list", () => {
    expect(mapDbOrder({ ...order, order_items: null }).items).toEqual([]);
  });
});

describe("mapDbReview", () => {
  it("works without a photo or a linked product", () => {
    const review = mapDbReview({
      id: "r1",
      customer_name: "Buyer",
      review_text: "Lovely",
      rating: "5",
      photo_path: null,
      product_id: null,
      products: null,
      is_published: true,
    });
    expect(review).toMatchObject({ rating: 5, photoUrl: "", productId: null, isPublished: true });
    expect(review.productName).toBeUndefined();
  });
});
