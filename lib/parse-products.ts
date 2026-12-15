import type { Product, Rating } from "./types";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function parseRating(value: unknown): Rating | null {
  if (!isRecord(value)) return null;
  const { rate, count } = value;
  if (!isFiniteNumber(rate) || !isFiniteNumber(count)) return null;
  return { rate, count };
}

function parseProduct(value: unknown): Product | null {
  if (!isRecord(value)) return null;
  const { id, title, price, description, category, image } = value;
  const rating = parseRating(value.rating);
  if (
    !isFiniteNumber(id) ||
    typeof title !== "string" ||
    !isFiniteNumber(price) ||
    typeof description !== "string" ||
    typeof category !== "string" ||
    typeof image !== "string" ||
    rating === null
  ) {
    return null;
  }
  return { id, title, price, description, category, image, rating };
}

/**
 * Narrows the Fake Store API response to `Product[]`.
 * Throws if the payload isn't an array; drops individual malformed items
 * so one bad record doesn't take down the whole page.
 */
export function parseProducts(json: unknown): Product[] {
  if (!Array.isArray(json)) {
    throw new TypeError("Expected an array of products");
  }
  return json.map(parseProduct).filter((p): p is Product => p !== null);
}
