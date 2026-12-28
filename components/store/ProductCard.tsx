"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { calcDiscountPercent, getStorefrontPrice } from "@/lib/types";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority }: ProductCardProps) {
  const { addItem, hasItem } = useCart();
  const discount = calcDiscountPercent(product.displayPrice, product.discountPrice);
  const inCart = hasItem(product.id);
  const soldOut = product.isSold;
  const storefrontPrice = getStorefrontPrice(product);

  const handleQuickAdd = () => {
    if (inCart || soldOut) return;
    addItem({
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      discountPrice: product.discountPrice,
      displayPrice: product.displayPrice,
    });
  };

  return (
    <div className="group relative">
      <div className={`relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-100 ${soldOut ? "opacity-90" : ""}`}>
        <Image
          src={product.imageUrl || "/placeholder-product.svg"}
          alt=""
          fill
          className={`object-cover transition-transform duration-500 ${soldOut ? "" : "group-hover:scale-105"}`}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          priority={priority}
        />

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35">
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-stone-900 sm:text-sm">
              Sold Out
            </span>
          </div>
        )}

        {discount > 0 && !soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            -{discount}%
          </span>
        )}

        {!soldOut && (
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={inCart}
            aria-label={inCart ? `${product.name} is in your cart` : `Add ${product.name} to cart`}
            className="absolute bottom-2.5 right-2.5 z-10 flex h-11 w-11 items-center justify-center gap-2 rounded-full bg-stone-900 text-sm font-semibold text-white transition duration-300 disabled:bg-stone-600 can-hover:inset-x-0 can-hover:bottom-0 can-hover:h-12 can-hover:w-full can-hover:rounded-none can-hover:opacity-0 can-hover:hover:bg-rose-700 can-hover:focus-visible:opacity-100 can-hover:focus-visible:-outline-offset-4 can-hover:group-hover:opacity-100 can-hover:disabled:hover:bg-stone-600"
          >
            {inCart ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
            <span className="hidden can-hover:inline">{inCart ? "In Cart" : "Add to Cart"}</span>
          </button>
        )}
      </div>

      <div className="mt-3 space-y-1 px-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          {product.brand}
        </p>
        <h3 className="line-clamp-2 text-sm font-medium text-stone-900 group-hover:text-rose-600 transition-colors">
          {/* The stretched link makes the whole card clickable without nesting the button in it. */}
          <Link href={`/product/${product.id}`} className="after:absolute after:inset-0 after:rounded-2xl">
            {product.name}
          </Link>
        </h3>
        <p className="text-xs text-stone-500">{product.volume}</p>
        <div className="flex items-center gap-2 pt-0.5">
          <span className="font-semibold text-stone-900">
            {formatCurrency(storefrontPrice)}
          </span>
          {!soldOut && discount > 0 && (
            <span className="text-sm text-stone-500 line-through">
              {formatCurrency(product.displayPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
