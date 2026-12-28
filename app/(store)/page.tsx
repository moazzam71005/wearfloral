"use client";

import { useData } from "@/context/DataContext";
import { Hero } from "@/components/store/Hero";
import { PaymentInfo } from "@/components/store/PaymentInfo";
import { ReviewsCarousel } from "@/components/store/ReviewsCarousel";
import { BrandCards } from "@/components/store/BrandCards";
import { ProductRow } from "@/components/store/ProductRow";
import { BedsheetHighlights } from "@/components/store/BedsheetHighlights";
import { LoadError } from "@/components/store/LoadError";
import { ProductRowSkeleton } from "@/components/store/ProductSkeleton";
import { WhatsAppCta } from "@/components/store/WhatsAppCta";
import { BRANDS } from "@/lib/constants";

export default function HomePage() {
  const { products, reviews, isLoading, error } = useData();

  const fabricProducts = products.filter((p) => p.category !== "bedsheet");
  const bedsheetProducts = products.filter((p) => p.category === "bedsheet");

  const brandsWithProducts = BRANDS.filter((brand) =>
    fabricProducts.some((p) => p.brand === brand)
  );

  return (
    <>
      <Hero />
      <PaymentInfo />
      {isLoading && <ProductRowSkeleton />}
      {error && <LoadError />}
      <ReviewsCarousel reviews={reviews} />
      <BrandCards products={fabricProducts} />
      {bedsheetProducts.length > 0 && (
        <ProductRow
          title="Bedsheets"
          label="King Size"
          products={bedsheetProducts}
          viewAllHref="/shop?category=bedsheet"
          highlights={<BedsheetHighlights />}
        />
      )}
      {brandsWithProducts.map((brand) => {
        const brandProducts = fabricProducts.filter((p) => p.brand === brand);
        if (brandProducts.length === 0) return null;
        return (
          <ProductRow
            key={brand}
            title={brand}
            label="Brand Collection"
            products={brandProducts}
            viewAllHref={`/shop?brand=${encodeURIComponent(brand)}`}
          />
        );
      })}
      {!isLoading && !error && products.length === 0 && (
        <div className="py-20 text-center text-stone-500">
          <p className="text-lg">New pieces coming soon!</p>
          <p className="mt-2 text-sm">Check back for unstitched fabrics and King size bedsheets.</p>
        </div>
      )}
      <WhatsAppCta />
    </>
  );
}
