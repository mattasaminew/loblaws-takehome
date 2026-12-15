import { describe, expect, it } from "vitest";
import { filterProducts, filtersToQueryString, getCategories, parseFilters } from "./filters";
import type { Product } from "./types";

function makeProduct(id: number, category: string): Product {
  return {
    id,
    title: `Product ${id}`,
    price: id,
    description: "",
    category,
    image: `https://fakestoreapi.com/img/${id}.png`,
    rating: { rate: 4, count: 10 },
  };
}

const products = [
  makeProduct(1, "jewelery"),
  makeProduct(2, "electronics"),
  makeProduct(3, "jewelery"),
  makeProduct(4, "men's clothing"),
];

describe("parseFilters", () => {
  it("returns a null category when the param is missing", () => {
    expect(parseFilters(new URLSearchParams(""))).toEqual({ category: null });
  });

  it("returns a null category when the param is empty", () => {
    expect(parseFilters(new URLSearchParams("category="))).toEqual({ category: null });
  });

  it("reads the category param", () => {
    expect(parseFilters(new URLSearchParams("category=men%27s+clothing"))).toEqual({
      category: "men's clothing",
    });
  });
});

describe("filtersToQueryString", () => {
  it("returns an empty string when no filters are set", () => {
    expect(filtersToQueryString({ category: null })).toBe("");
  });

  it("round-trips through parseFilters", () => {
    const filters = { category: "men's clothing" };
    expect(parseFilters(new URLSearchParams(filtersToQueryString(filters)))).toEqual(filters);
  });
});

describe("filterProducts", () => {
  it("returns every product when no category is set", () => {
    expect(filterProducts(products, { category: null })).toEqual(products);
  });

  it("returns only products in the category", () => {
    expect(filterProducts(products, { category: "jewelery" }).map((p) => p.id)).toEqual([1, 3]);
  });

  it("returns nothing for an unknown category", () => {
    expect(filterProducts(products, { category: "nope" })).toEqual([]);
  });
});

describe("getCategories", () => {
  it("returns unique categories sorted alphabetically", () => {
    expect(getCategories(products)).toEqual(["electronics", "jewelery", "men's clothing"]);
  });
});
