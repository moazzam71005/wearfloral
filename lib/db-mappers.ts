import type { Order, OrderItem, OrderStatus, Product, Review } from "./types";
import { getProductImageUrl, getReviewImageUrl } from "./supabase";

export interface DbProduct {
  id: string;
  product_code: string;
  name: string;
  brand: string;
  volume: string;
  description: string;
  image_path: string;
  image_paths?: string[] | null;
  thumbnail_index?: number | null;
  display_price: number;
  discount_price: number;
  purchase_price: number;
  is_sold: boolean;
  category?: string | null;
  created_at: string;
}

export function mapDbProduct(row: DbProduct): Product {
  const imagePaths =
    row.image_paths && row.image_paths.length > 0
      ? row.image_paths
      : row.image_path
        ? [row.image_path]
        : [];
  const thumbnailIndex = Math.max(
    0,
    Math.min(row.thumbnail_index ?? 0, Math.max(0, imagePaths.length - 1))
  );
  const imageUrls = imagePaths.map((p) => getProductImageUrl(p));
  const imageUrl =
    imageUrls[thumbnailIndex] ??
    imageUrls[0] ??
    getProductImageUrl(row.image_path ?? "");

  return {
    id: row.id,
    productCode: row.product_code,
    name: row.name,
    brand: row.brand,
    volume: row.volume,
    description: row.description,
    imagePath: imagePaths[thumbnailIndex] ?? row.image_path ?? "",
    imageUrl,
    imagePaths,
    imageUrls,
    thumbnailIndex,
    displayPrice: Number(row.display_price),
    discountPrice: Number(row.discount_price),
    purchasePrice: Number(row.purchase_price),
    isSold: row.is_sold,
    category: row.category === "bedsheet" ? "bedsheet" : "fabric",
    createdAt: row.created_at,
  };
}

export function productToDb(
  product: Partial<Product> & {
    productCode: string;
    name: string;
    brand: string;
    displayPrice: number;
    discountPrice: number;
    purchasePrice: number;
  }
) {
  return {
    product_code: product.productCode,
    name: product.name,
    brand: product.brand,
    volume: product.volume ?? "",
    description: product.description ?? "",
    image_path: product.imagePath ?? "",
    image_paths: product.imagePaths ?? (product.imagePath ? [product.imagePath] : []),
    thumbnail_index: product.thumbnailIndex ?? 0,
    display_price: product.displayPrice,
    discount_price: product.discountPrice,
    purchase_price: product.purchasePrice,
    is_sold: product.isSold ?? false,
    category: product.category === "bedsheet" ? "bedsheet" : "fabric",
  };
}

export function mapDbOrder(row: Record<string, unknown>): Order {
  const items = (row.order_items as Record<string, unknown>[] | null) ?? [];
  return {
    id: row.id as string,
    customerId: (row.customer_id as string | null) ?? null,
    customerName: row.customer_name as string,
    customerEmail: row.customer_email as string,
    customerPhone: row.customer_phone as string,
    shippingAddress: row.shipping_address as string,
    city: row.city as string,
    items: items.map(
      (item): OrderItem => ({
        productId: item.product_id as string,
        name: item.name as string,
        imageUrl: (item.image_url as string) ?? "",
        brand: (item.brand as string) ?? "",
        volume: (item.volume as string) ?? "",
        displayPrice: Number(item.display_price),
        discountPrice: Number(item.discount_price),
        purchasePrice: Number(item.purchase_price),
      })
    ),
    subtotal: Number(row.subtotal),
    shipping: Number(row.shipping_fee),
    total: Number(row.total),
    status: row.status as OrderStatus,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export function mapDbReview(row: Record<string, unknown>): Review {
  const productId = (row.product_id as string | null) ?? null;
  const linked = row.products as { name?: string; brand?: string } | null;
  const photoPath = (row.photo_path as string) ?? "";
  return {
    id: row.id as string,
    customerName: row.customer_name as string,
    reviewText: row.review_text as string,
    rating: Number(row.rating),
    photoPath,
    photoUrl: getReviewImageUrl(photoPath),
    productId,
    productName: linked?.name,
    productBrand: linked?.brand,
    isPublished: Boolean(row.is_published),
    createdAt: row.created_at as string,
  };
}
