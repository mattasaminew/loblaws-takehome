import { describe, expect, it } from "vitest";
import { mergeUniqueById } from "./merge-unique";

const item = (id: number, label = `item ${id}`) => ({ id, label });

describe("mergeUniqueById", () => {
  it("appends new items after existing ones", () => {
    expect(mergeUniqueById([item(1)], [item(2), item(3)])).toEqual([item(1), item(2), item(3)]);
  });

  it("skips items whose id is already present", () => {
    expect(mergeUniqueById([item(1), item(2)], [item(2), item(3)]).map((i) => i.id)).toEqual([
      1, 2, 3,
    ]);
  });

  it("keeps the existing copy when an id repeats", () => {
    expect(mergeUniqueById([item(1, "original")], [item(1, "duplicate")])).toEqual([
      item(1, "original"),
    ]);
  });

  it("skips duplicates within the incoming page", () => {
    expect(mergeUniqueById([], [item(1), item(1), item(2)]).map((i) => i.id)).toEqual([1, 2]);
  });

  it("returns the existing items when the page is empty", () => {
    expect(mergeUniqueById([item(1)], [])).toEqual([item(1)]);
  });
});
