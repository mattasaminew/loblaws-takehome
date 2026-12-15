import { describe, expect, it } from "vitest";
import { paginate } from "./paginate";

const items = [1, 2, 3, 4, 5];

describe("paginate", () => {
  it("returns the first page and the next offset", () => {
    expect(paginate(items, 0, 2)).toEqual({ items: [1, 2], nextOffset: 2 });
  });

  it("returns a middle page", () => {
    expect(paginate(items, 2, 2)).toEqual({ items: [3, 4], nextOffset: 4 });
  });

  it("returns a null next offset on a partial last page", () => {
    expect(paginate(items, 4, 2)).toEqual({ items: [5], nextOffset: null });
  });

  it("returns a null next offset when the last page is exactly full", () => {
    expect(paginate([1, 2, 3, 4], 2, 2)).toEqual({ items: [3, 4], nextOffset: null });
  });

  it("returns an empty page when the offset is past the end", () => {
    expect(paginate(items, 10, 2)).toEqual({ items: [], nextOffset: null });
  });

  it("returns an empty page for an empty list", () => {
    expect(paginate([], 0, 2)).toEqual({ items: [], nextOffset: null });
  });
});
