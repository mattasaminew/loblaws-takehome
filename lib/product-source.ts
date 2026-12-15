import { filterProducts } from "./filters";
import { paginate } from "./paginate";
import type { FetchProductPage, Product } from "./types";

export const PAGE_SIZE = 8;

type ProductSourceOptions = {
  /** Simulated network latency per page. */
  delayMs: number;
  /** Probability (0–1) that a page request rejects, for demoing error states. */
  failRate?: number;
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * The data seam for the listing. Today it pages through an in-memory list
 * (the Fake Store API has no offset/cursor and only 20 items). Swapping to a
 * real paginated endpoint only changes this function; callers keep the same
 * `(query) => Promise<ProductPage>` contract.
 */
export function createProductSource(
  products: readonly Product[],
  { delayMs, failRate = 0 }: ProductSourceOptions,
): FetchProductPage {
  return async ({ filters, offset, limit }) => {
    await wait(delayMs);
    if (Math.random() < failRate) {
      throw new Error("Failed to load products");
    }
    return paginate(filterProducts(products, filters), offset, limit);
  };
}
