"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { useData } from "@/context/DataContext";
import { ProductCard } from "@/components/store/ProductCard";
import { LoadError } from "@/components/store/LoadError";
import { ProductGridSkeleton } from "@/components/store/ProductSkeleton";
import { FilterSidebar } from "@/components/store/FilterSidebar";
import { BedsheetHighlights } from "@/components/store/BedsheetHighlights";
import { defaultFilters, filterProducts } from "@/lib/filters";
import type { ProductFilters, SortOption } from "@/lib/types";
import { BRANDS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
};

export default function ShopPage() {
  const { products, isLoading, error } = useData();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<ProductFilters>(defaultFilters);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 12;

  useEffect(() => {
    const search = searchParams.get("search") || "";
    const brand = searchParams.get("brand");
    const categoryParam = searchParams.get("category");
    const category =
      categoryParam === "bedsheet" || categoryParam === "fabric"
        ? categoryParam
        : "all";
    setFilters((prev) => ({
      ...prev,
      search,
      brands: brand ? [brand] : [],
      category,
    }));
    setPage(1);
  }, [searchParams]);

  const filteredProducts = useMemo(
    () => filterProducts(products, filters),
    [products, filters]
  );

  const paginatedProducts = useMemo(
    () => filteredProducts.slice(0, page * perPage),
    [filteredProducts, page]
  );

  const hasMore = paginatedProducts.length < filteredProducts.length;

  const brandOptions = useMemo(() => {
    const stocked = products
      .filter((p) => filters.category === "all" || p.category === filters.category)
      .map((p) => p.brand.trim())
      .filter(Boolean);
    // Only list brands with pieces, plus any selected brand so it can be unticked.
    const shown = new Set([...stocked, ...filters.brands]);
    const known = BRANDS.filter((brand) => shown.has(brand));
    const custom = Array.from(shown)
      .filter((brand) => !(BRANDS as readonly string[]).includes(brand))
      .sort((a, b) => a.localeCompare(b));
    return [...known, ...custom];
  }, [products, filters.category, filters.brands]);

  const availableCount = filteredProducts.filter((p) => !p.isSold).length;

  const updateFilters = useCallback((next: ProductFilters) => {
    setFilters(next);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((value: string | null) => {
    if (!value) return;
    setFilters((prev) => ({ ...prev, sort: value as SortOption }));
    setPage(1);
  }, []);

  if (error) return <LoadError />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-900">
          {filters.category === "bedsheet" ? "Shop Bedsheets" : "Shop"}
        </h1>
        <p className="mt-1 text-stone-500" aria-live="polite">
          {isLoading ? (
            "Loading pieces…"
          ) : (
            <>
              {availableCount} piece{availableCount !== 1 ? "s" : ""} available
              {filters.search && <> for &ldquo;{filters.search}&rdquo;</>}
            </>
          )}
        </p>
        {filters.category === "bedsheet" && (
          <BedsheetHighlights className="mt-4" />
        )}
      </div>

      <div className="flex gap-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-28 rounded-xl border border-stone-200 p-5">
            <FilterSidebar filters={filters} onChange={updateFilters} brands={brandOptions} />
          </div>
        </aside>

        <div className="flex-1">
          <div className="mb-6 flex items-center justify-between gap-4">
            <Button
              variant="outline"
              className="lg:hidden gap-2"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </Button>
            <Select items={SORT_LABELS} value={filters.sort} onValueChange={handleSortChange}>
              <SelectTrigger className="w-[180px] ml-auto" aria-label="Sort by">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SORT_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <ProductGridSkeleton />
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-stone-500">No products match your filters.</p>
              <Button variant="outline" className="mt-4" onClick={() => updateFilters(defaultFilters)}>
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-10 text-center">
                  <Button variant="outline" onClick={() => setPage((p) => p + 1)}>
                    Load More
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent side="left" className="w-full sm:max-w-sm overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-6">
            <FilterSidebar
              filters={filters}
              onChange={updateFilters}
              onClose={() => setMobileFiltersOpen(false)}
              isMobile
              brands={brandOptions}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
