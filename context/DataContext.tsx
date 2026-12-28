"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "@/lib/supabase";
import { mapDbProduct, productToDb } from "@/lib/db-mappers";
import { PRODUCT_IMAGE_BUCKET, REVIEW_IMAGE_BUCKET } from "@/lib/constants";
import {
  CONFIRMED_STATUSES,
  getProductIdsToRelist,
  sortProductsForDisplay,
} from "@/lib/products";
import { getReviewImageUrl } from "@/lib/supabase";
import type {
  CustomerWithStats,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductInput,
  Review,
  ReviewInput,
} from "@/lib/types";

interface DataContextValue {
  products: Product[];
  allProducts: Product[];
  orders: Order[];
  customers: CustomerWithStats[];
  reviews: Review[];
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  refreshProducts: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  refreshCustomers: () => Promise<void>;
  refreshReviews: () => Promise<void>;
  addProduct: (data: ProductInput, imageFiles: File[]) => Promise<void>;
  updateProduct: (
    id: string,
    data: Partial<ProductInput>,
    imageFiles?: File[]
  ) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  markProductSold: (id: string) => Promise<void>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  placeOrder: (
    order: Omit<Order, "createdAt" | "updatedAt">,
    options?: { markSold?: boolean }
  ) => Promise<void>;
  /** Ids from the list that have sold, or been removed, since the page loaded. */
  findUnavailable: (productIds: string[]) => Promise<string[]>;
  fetchCustomerOrders: (customerId: string) => Promise<Order[]>;
  addReview: (data: ReviewInput, photoFile?: File | null) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

function mapDbOrder(row: Record<string, unknown>): Order {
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

async function uploadProductImage(file: File, productCode: string): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${productCode}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, file, { upsert: true });
  if (error) throw error;
  return path;
}

async function uploadProductImages(files: File[], productCode: string): Promise<string[]> {
  const paths: string[] = [];
  for (const file of files) {
    // Sequential upload avoids duplicate names caused by same timestamps.
    const path = await uploadProductImage(file, productCode);
    paths.push(path);
  }
  return paths;
}

async function uploadReviewImage(file: File): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `review-${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from(REVIEW_IMAGE_BUCKET)
    .upload(path, file, { upsert: true });
  if (error) throw error;
  return path;
}

function mapDbReview(row: Record<string, unknown>): Review {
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

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerWithStats[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const products = useMemo(
    () => sortProductsForDisplay(allProducts),
    [allProducts]
  );

  const refreshProducts = useCallback(async () => {
    const { data, error: err } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (err) throw err;
    setAllProducts((data ?? []).map(mapDbProduct));
  }, []);

  const refreshReviews = useCallback(async () => {
    const { data, error: err } = await supabase
      .from("reviews")
      .select("*, products(name, brand)")
      .order("created_at", { ascending: false });
    if (err) throw err;
    setReviews((data ?? []).map((row) => mapDbReview(row as Record<string, unknown>)));
  }, []);
  const refreshOrders = useCallback(async () => {
    const { data, error: err } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });
    if (err) throw err;
    setOrders((data ?? []).map(mapDbOrder));
  }, []);

  const refreshCustomers = useCallback(async () => {
    const { data: profiles, error: profileErr } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (profileErr) throw profileErr;

    const { data: allOrders } = await supabase
      .from("orders")
      .select("customer_id, total, status");

    const statsMap = new Map<string, { count: number; spent: number }>();
    (allOrders ?? []).forEach((o) => {
      const cid = o.customer_id as string | null;
      if (!cid) return;
      const current = statsMap.get(cid) ?? { count: 0, spent: 0 };
      if (o.status !== "Cancelled") {
        current.count += 1;
        current.spent += Number(o.total);
      }
      statsMap.set(cid, current);
    });

    setCustomers(
      (profiles ?? []).map((p) => {
        const stats = statsMap.get(p.id as string) ?? { count: 0, spent: 0 };
        return {
          id: p.id as string,
          name: p.name as string,
          phone: p.phone as string,
          address: p.address as string,
          city: p.city as string,
          createdAt: p.created_at as string,
          orderCount: stats.count,
          totalSpent: stats.spent,
        };
      })
    );
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    // Reviews are optional, so they never hold up or break the shop.
    refreshReviews().catch(() => {});
    try {
      await refreshProducts();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setIsLoading(false);
    }
  }, [refreshProducts, refreshReviews]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const addReview = useCallback(
    async (data: ReviewInput, photoFile?: File | null) => {
      let photoPath = "";
      if (photoFile) {
        photoPath = await uploadReviewImage(photoFile);
      }
      const { error: err } = await supabase.from("reviews").insert({
        customer_name: data.customerName.trim(),
        review_text: data.reviewText.trim(),
        rating: data.rating,
        photo_path: photoPath,
        product_id: data.productId || null,
        is_published: data.isPublished ?? true,
      });
      if (err) throw new Error(err.message);
      await refreshReviews();
    },
    [refreshReviews]
  );

  const deleteReview = useCallback(
    async (id: string) => {
      const review = reviews.find((r) => r.id === id);
      const { error: err } = await supabase.from("reviews").delete().eq("id", id);
      if (err) throw new Error(err.message);
      if (review?.photoPath) {
        await supabase.storage.from(REVIEW_IMAGE_BUCKET).remove([review.photoPath]);
      }
      await refreshReviews();
    },
    [reviews, refreshReviews]
  );
  const addProduct = useCallback(
    async (data: ProductInput, imageFiles: File[]) => {
      const uploadedPaths =
        imageFiles.length > 0
          ? await uploadProductImages(imageFiles, data.productCode)
          : [];
      const thumbnailIndex = Math.max(
        0,
        Math.min(data.thumbnailIndex ?? 0, Math.max(0, uploadedPaths.length - 1))
      );
      const imagePath = uploadedPaths[thumbnailIndex] ?? "";
      const { error: err } = await supabase.from("products").insert(
        productToDb({
          ...data,
          imagePath,
          imagePaths: uploadedPaths,
          thumbnailIndex,
          isSold: data.isSold ?? false,
        })
      );
      if (err) throw err;
      await refreshProducts();
    },
    [refreshProducts]
  );

  const updateProduct = useCallback(
    async (id: string, data: Partial<ProductInput>, imageFiles?: File[]) => {
      const existingProduct = allProducts.find((p) => p.id === id);
      let imagePaths = data.imagePaths ?? existingProduct?.imagePaths ?? [];

      if (imageFiles && imageFiles.length > 0 && data.productCode) {
        imagePaths = await uploadProductImages(imageFiles, data.productCode);
      }

      const thumbnailIndex = Math.max(
        0,
        Math.min(
          data.thumbnailIndex ?? existingProduct?.thumbnailIndex ?? 0,
          Math.max(0, imagePaths.length - 1)
        )
      );
      const imagePath = imagePaths[thumbnailIndex] ?? data.imagePath ?? "";

      const updates = productToDb({
        productCode: data.productCode ?? "",
        name: data.name ?? "",
        brand: data.brand ?? "",
        volume: data.volume,
        description: data.description,
        imagePath,
        imagePaths,
        thumbnailIndex,
        displayPrice: data.displayPrice ?? 0,
        discountPrice: data.discountPrice ?? 0,
        purchasePrice: data.purchasePrice ?? 0,
        isSold: data.isSold ?? existingProduct?.isSold ?? false,
        category: data.category ?? existingProduct?.category ?? "fabric",
      });
      const { error: err } = await supabase
        .from("products")
        .update(updates)
        .eq("id", id);
      if (err) throw err;
      await refreshProducts();
    },
    [allProducts, refreshProducts]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      const product = allProducts.find((p) => p.id === id);
      const { error: err } = await supabase.from("products").delete().eq("id", id);
      if (err) throw err;
      if (product?.imagePath) {
        await supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .remove(product.imagePaths?.length ? product.imagePaths : [product.imagePath]);
      }
      await refreshProducts();
    },
    [allProducts, refreshProducts]
  );

  const markProductSold = useCallback(
    async (id: string) => {
      const { error: err } = await supabase
        .from("products")
        .update({ is_sold: true })
        .eq("id", id);
      if (err) throw err;
      await refreshProducts();
    },
    [refreshProducts]
  );

  const updateOrderStatus = useCallback(
    async (id: string, status: OrderStatus) => {
      const existing = orders.find((o) => o.id === id);
      const { error: err } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", id);
      if (err) throw err;

      const productIds = existing?.items.map((i) => i.productId).filter(Boolean) ?? [];

      // Confirming payment / shipping: mark unique pieces sold.
      if (existing && CONFIRMED_STATUSES.includes(status) && productIds.length > 0) {
        await supabase.from("products").update({ is_sold: true }).in("id", productIds);
        await refreshProducts();
      }

      // Cancelled: put pieces back on the shop unless someone else bought them.
      if (existing && status === "Cancelled") {
        const relistIds = getProductIdsToRelist(existing, orders);
        if (relistIds.length > 0) {
          await supabase.from("products").update({ is_sold: false }).in("id", relistIds);
          await refreshProducts();
        }
      }

      await refreshOrders();
    },
    [orders, refreshOrders, refreshProducts]
  );

  const placeOrder = useCallback(
    async (
      order: Omit<Order, "createdAt" | "updatedAt">,
      options?: { markSold?: boolean }
    ) => {
      const { error: orderErr } = await supabase.from("orders").insert({
        id: order.id,
        customer_id: order.customerId || null,
        customer_name: order.customerName,
        customer_email: order.customerEmail,
        customer_phone: order.customerPhone,
        shipping_address: order.shippingAddress,
        city: order.city,
        subtotal: order.subtotal,
        shipping_fee: order.shipping,
        total: order.total,
        status: order.status,
      });
      if (orderErr) throw new Error(orderErr.message);

      const orderItems = order.items.map((item) => ({
        order_id: order.id,
        product_id: item.productId,
        name: item.name,
        image_url: item.imageUrl,
        brand: item.brand,
        volume: item.volume,
        display_price: item.displayPrice,
        discount_price: item.discountPrice,
        purchase_price: item.purchasePrice,
      }));

      const { error: itemsErr } = await supabase
        .from("order_items")
        .insert(orderItems);
      if (itemsErr) throw new Error(itemsErr.message);

      // WhatsApp checkout keeps pieces available until you confirm in admin.
      if (options?.markSold) {
        const productIds = order.items.map((i) => i.productId);
        const { error: soldErr } = await supabase
          .from("products")
          .update({ is_sold: true })
          .in("id", productIds);
        if (soldErr) throw new Error(soldErr.message);
        await refreshProducts();
      }

      // Guest users cannot list orders (RLS) — ignore refresh failures.
      try {
        await refreshOrders();
      } catch {
        /* no-op for guests */
      }
    },
    [refreshProducts, refreshOrders]
  );

  const findUnavailable = useCallback(async (productIds: string[]) => {
    const { data, error: err } = await supabase
      .from("products")
      .select("id, is_sold")
      .in("id", productIds);
    if (err) throw new Error(err.message);
    const available = new Set((data ?? []).filter((p) => !p.is_sold).map((p) => p.id));
    return productIds.filter((id) => !available.has(id));
  }, []);

  const fetchCustomerOrders = useCallback(async (customerId: string) => {
    const { data, error: err } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false });
    if (err) throw err;
    return (data ?? []).map(mapDbOrder);
  }, []);

  const value = useMemo(
    () => ({
      products,
      allProducts,
      orders,
      customers,
      reviews,
      isLoading,
      error,
      reload,
      refreshProducts,
      refreshOrders,
      refreshCustomers,
      refreshReviews,
      addProduct,
      updateProduct,
      deleteProduct,
      markProductSold,
      updateOrderStatus,
      placeOrder,
      findUnavailable,
      fetchCustomerOrders,
      addReview,
      deleteReview,
    }),
    [
      products,
      allProducts,
      orders,
      customers,
      reviews,
      isLoading,
      error,
      reload,
      refreshProducts,
      refreshOrders,
      refreshCustomers,
      refreshReviews,
      addProduct,
      updateProduct,
      deleteProduct,
      markProductSold,
      updateOrderStatus,
      placeOrder,
      findUnavailable,
      fetchCustomerOrders,
      addReview,
      deleteReview,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider");
  }
  return context;
}
