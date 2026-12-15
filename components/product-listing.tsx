"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { CircleAlert } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { FilterBar } from "@/components/filter-bar";
import { LoadMoreSentinel } from "@/components/load-more-sentinel";
import { MAX_GRID_COLUMNS, ProductGrid } from "@/components/product-grid";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { Alert, AlertAction, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useInfiniteProducts } from "@/hooks/use-infinite-products";
import { filterProducts, filtersToQueryString, getCategories, parseFilters } from "@/lib/filters";
import { paginate } from "@/lib/paginate";
import { richSlots } from "@/lib/rich-content.config";
import { resolveRichSlots } from "@/lib/rich-slots";
import { createProductSource, PAGE_SIZE } from "@/lib/product-source";
import type { FetchProductPage, Product, ProductFilters } from "@/lib/types";

const NO_FILTERS: ProductFilters = { category: null };

/** Simulated latency for each page after the first. */
const SIMULATED_DELAY_MS = 600;
/** Set to e.g. 0.3 to demo the load-more error and Retry. */
const SIMULATED_FAIL_RATE = 0;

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
  const fetchPage = useMemo(
    () =>
      createProductSource(products, {
        delayMs: SIMULATED_DELAY_MS,
        failRate: SIMULATED_FAIL_RATE,
      }),
    [products],
  );

  const clearFilters = () => setFilters(NO_FILTERS);

  return (
    <div className="flex flex-col gap-6">
      <FilterBar
        categories={categories}
        filters={filters}
        onChange={setFilters}
        onClear={clearFilters}
      />
      {/* Keyed on the filters: a change remounts the results, resetting pagination
          and discarding any in-flight page from the previous filter. */}
      <FilteredResults
        key={filtersToQueryString(filters)}
        products={products}
        filters={filters}
        fetchPage={fetchPage}
        onClearFilters={clearFilters}
      />
    </div>
  );
}

type FilteredResultsProps = {
  products: Product[];
  filters: ProductFilters;
  fetchPage: FetchProductPage;
  onClearFilters: () => void;
};

function FilteredResults({ products, filters, fetchPage, onClearFilters }: FilteredResultsProps) {
  const matching = useMemo(() => filterProducts(products, filters), [products, filters]);
  const initialPage = useMemo(() => paginate(matching, 0, PAGE_SIZE), [matching]);
  const { items, status, hasMore, loadMore, retry } = useInfiniteProducts({
    fetchPage,
    filters,
    initialPage,
    pageSize: PAGE_SIZE,
  });
  const slots = resolveRichSlots(richSlots, {
    itemCount: items.length,
    maxColumns: MAX_GRID_COLUMNS,
    hasMore,
  });

  if (items.length === 0) {
    return (
      <EmptyState
        action={
          <Button type="button" variant="outline" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {items.length} of {matching.length} products
      </p>

      <ProductGrid products={items} slots={slots} />

      {status === "loading" && <ProductGridSkeleton count={4} />}

      {status === "error" && (
        <Alert variant="destructive">
          <CircleAlert aria-hidden />
          <AlertTitle>Couldn&apos;t load more products.</AlertTitle>
          <AlertAction>
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              Retry
            </Button>
          </AlertAction>
        </Alert>
      )}

      {hasMore && status !== "error" && (
        <LoadMoreSentinel onLoadMore={loadMore} enabled={status === "idle"} />
      )}

      {!hasMore && (
        <p className="text-center text-sm text-muted-foreground">
          You&apos;ve reached the end of the results.
        </p>
      )}
    </div>
  );
}
