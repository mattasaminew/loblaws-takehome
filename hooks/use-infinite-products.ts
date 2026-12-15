import { useCallback, useEffect, useRef, useState } from "react";
import { mergeUniqueById } from "@/lib/merge-unique";
import type { FetchProductPage, Product, ProductFilters, ProductPage } from "@/lib/types";

export type InfiniteStatus = "idle" | "loading" | "error";

type UseInfiniteProductsOptions = {
  fetchPage: FetchProductPage;
  filters: ProductFilters;
  /** Page 1, already available from the server render. Later pages go through `fetchPage`. */
  initialPage: ProductPage;
  pageSize: number;
};

/**
 * Accumulates pages from the data seam.
 * Remount (via `key`) when filters change; that resets all state, and the
 * `active` guard drops any response that lands after unmount.
 */
export function useInfiniteProducts({
  fetchPage,
  filters,
  initialPage,
  pageSize,
}: UseInfiniteProductsOptions) {
  const [items, setItems] = useState<Product[]>(initialPage.items);
  const [nextOffset, setNextOffset] = useState<number | null>(initialPage.nextOffset);
  const [status, setStatus] = useState<InfiniteStatus>("idle");

  const inFlight = useRef(false);
  const active = useRef(true);

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (inFlight.current || nextOffset === null) return;
    inFlight.current = true;
    setStatus("loading");
    try {
      const page = await fetchPage({ filters, offset: nextOffset, limit: pageSize });
      if (!active.current) return;
      setItems((prev) => mergeUniqueById(prev, page.items));
      setNextOffset(page.nextOffset);
      setStatus("idle");
    } catch {
      if (!active.current) return;
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }, [fetchPage, filters, nextOffset, pageSize]);

  return {
    items,
    status,
    hasMore: nextOffset !== null,
    loadMore,
    /** Retries the same offset that failed. */
    retry: loadMore,
  };
}
