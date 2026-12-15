import { describe, expect, it } from "vitest";
import { parseProducts } from "./parse-products";

const validItem = {
  id: 1,
  title: "Backpack",
  price: 109.95,
  description: "A bag",
  category: "men's clothing",
  image: "https://fakestoreapi.com/img/1.png",
  rating: { rate: 3.9, count: 120 },
};

describe("parseProducts", () => {
  it("returns typed products for a valid payload", () => {
    expect(parseProducts([validItem])).toEqual([validItem]);
  });

  it("throws when the payload is not an array", () => {
    expect(() => parseProducts({ products: [] })).toThrow();
  });

  it("drops items with a missing field", () => {
    const missingTitle: Record<string, unknown> = { ...validItem, id: 2 };
    delete missingTitle.title;
    expect(parseProducts([missingTitle, validItem])).toEqual([validItem]);
  });

  it("drops items with a wrongly typed field", () => {
    const badPrice = { ...validItem, id: 2, price: "109.95" };
    expect(parseProducts([badPrice, validItem])).toEqual([validItem]);
  });

  it("drops items with a malformed rating", () => {
    const badRating = { ...validItem, id: 3, rating: { rate: 4 } };
    expect(parseProducts([badRating, validItem])).toEqual([validItem]);
  });

  it("strips unknown extra fields", () => {
    expect(parseProducts([{ ...validItem, extra: true }])).toEqual([validItem]);
  });
});
