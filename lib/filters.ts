import type { Product, ProductFilters } from "./types";

const CATEGORY_PARAM = "category";

type SearchParamsReader = { get(name: string): string | null };

export function parseFilters(params: SearchParamsReader): ProductFilters {
  const category = params.get(CATEGORY_PARAM)?.trim();
  return { category: category ? category : null };
}

/** Serializes filters to a query string (no leading `?`); empty when none are set. */
export function filtersToQueryString(filters: ProductFilters): string {
  const params = new URLSearchParams();
  if (filters.category !== null) params.set(CATEGORY_PARAM, filters.category);
  return params.toString();
}

export function filterProducts(
  products: readonly Product[],
  filters: ProductFilters,
): Product[] {
  if (filters.category === null) return [...products];
  return products.filter((p) => p.category === filters.category);
}

export function getCategories(products: readonly Product[]): string[] {
  return [...new Set(products.map((p) => p.category))].sort((a, b) => a.localeCompare(b));
}
