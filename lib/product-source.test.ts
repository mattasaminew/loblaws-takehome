import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createProductSource } from "./product-source";
import type { Product } from "./types";

function makeProduct(id: number): Product {
  return {
    id,
    title: `Product ${id}`,
    price: id,
    description: "",
    category: "electronics",
    image: `https://fakestoreapi.com/img/${id}.png`,
    rating: { rate: 4, count: 10 },
  };
}

const products = [1, 2, 3, 4, 5].map(makeProduct);
const noFilters = { category: null };

describe("createProductSource", () => {
  it("returns the requested page", async () => {
    const fetchProductPage = createProductSource(products, { delayMs: 0 });
    const page = await fetchProductPage({ filters: noFilters, offset: 2, limit: 2 });
    expect(page.items.map((p) => p.id)).toEqual([3, 4]);
    expect(page.nextOffset).toBe(4);
  });

  it("yields every product exactly once when walking all pages", async () => {
    const fetchProductPage = createProductSource(products, { delayMs: 0 });
    const seen: number[] = [];
    let offset: number | null = 0;
    while (offset !== null) {
      const page = await fetchProductPage({ filters: noFilters, offset, limit: 2 });
      seen.push(...page.items.map((p) => p.id));
      offset = page.nextOffset;
    }
    expect(seen).toEqual([1, 2, 3, 4, 5]);
  });

  it("filters before paginating", async () => {
    const mixed = [
      ...products,
      { ...makeProduct(6), category: "jewelery" },
      { ...makeProduct(7), category: "jewelery" },
      { ...makeProduct(8), category: "jewelery" },
    ];
    const fetchProductPage = createProductSource(mixed, { delayMs: 0 });
    const filters = { category: "jewelery" };

    const first = await fetchProductPage({ filters, offset: 0, limit: 2 });
    expect(first.items.map((p) => p.id)).toEqual([6, 7]);
    expect(first.nextOffset).toBe(2);

    const last = await fetchProductPage({ filters, offset: 2, limit: 2 });
    expect(last.items.map((p) => p.id)).toEqual([8]);
    expect(last.nextOffset).toBeNull();
  });

  describe("with a simulated delay", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("resolves only after the delay", async () => {
      const fetchProductPage = createProductSource(products, { delayMs: 500 });
      const onResolve = vi.fn();
      void fetchProductPage({ filters: noFilters, offset: 0, limit: 2 }).then(onResolve);

      await vi.advanceTimersByTimeAsync(499);
      expect(onResolve).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);
      expect(onResolve).toHaveBeenCalledOnce();
    });
  });

  it("rejects when the simulated failure triggers", async () => {
    const fetchProductPage = createProductSource(products, {
      delayMs: 0,
      failRate: 1,
    });
    await expect(
      fetchProductPage({ filters: noFilters, offset: 0, limit: 2 }),
    ).rejects.toThrow();
  });
});
