import { cacheLife } from "next/cache";
import { parseProducts } from "./parse-products";
import type { Product } from "./types";

const PRODUCTS_URL = "https://fakestoreapi.com/products";

/**
 * Fetches the full catalog once and caches it for an hour.
 * Only viable because Fake Store returns a small, static list (20 items);
 * filtering and pagination happen client-side behind `createProductSource`.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");

  const res = await fetch(PRODUCTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch products: ${res.status} ${res.statusText}`);
  }
  const json: unknown = await res.json();
  return parseProducts(json);
}
