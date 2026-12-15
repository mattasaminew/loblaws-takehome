"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { ProductGrid } from "@/components/product-grid";
import { Button } from "@/components/ui/button";
import { filterProducts, filtersToQueryString, getCategories, parseFilters } from "@/lib/filters";
import { paginate } from "@/lib/paginate";
import { PAGE_SIZE } from "@/lib/product-source";
import type { Product, ProductFilters } from "@/lib/types";

const NO_FILTERS: ProductFilters = { category: null };

/**
 * Filters live in the URL. Writing with `history.replaceState` updates
 * `useSearchParams` without a server round trip or a new history entry.
 */
function useProductFilters() {
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  function setFilters(next: ProductFilters) {
    const query = filtersToQueryString(next);
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }

  return { filters, setFilters };
}

type ProductListingProps = {
  products: Product[];
};

export function ProductListing({ products }: ProductListingProps) {
  const { filters, setFilters } = useProductFilters();
  const categories = useMemo(() => getCategories(products), [products]);
  const matching = useMemo(() => filterProducts(products, filters), [products, filters]);
  // First page only; infinite scroll arrives in Task 4.
  const visible = paginate(matching, 0, PAGE_SIZE).items;

  const clearFilters = () => setFilters(NO_FILTERS);

  return (
    <div className="flex flex-col gap-6">
      <FilterBar
        categories={categories}
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
      />

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {visible.length} of {matching.length} products
      </p>

      {visible.length === 0 ? (
        <EmptyState
          action={
            <Button type="button" variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <ProductGrid products={visible} />
      )}
    </div>
  );
}
