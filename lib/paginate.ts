import type { Page } from "./types";

export function paginate<T>(items: readonly T[], offset: number, limit: number): Page<T> {
  const end = offset + limit;
  return {
    items: items.slice(offset, end),
    nextOffset: end < items.length ? end : null,
  };
}
