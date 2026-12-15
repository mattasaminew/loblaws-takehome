import { describe, expect, it } from "vitest";
import { resolveRichSlots, type RichSlot } from "./rich-slots";

function promo(id: string, afterRow: number): RichSlot {
  return { id, type: "promoBanner", afterRow, props: { title: id, description: "" } };
}

const MAX_COLUMNS = 4;
const layout = (itemCount: number, hasMore: boolean) => ({
  itemCount,
  maxColumns: MAX_COLUMNS,
  hasMore,
});

const rows = (slots: ReturnType<typeof resolveRichSlots>) =>
  slots.map((s) => ({ id: s.id, gridRow: s.gridRow }));

describe("resolveRichSlots", () => {
  it("places a slot on the row after `afterRow` once enough items fill the rows above it", () => {
    expect(rows(resolveRichSlots([promo("a", 2)], layout(8, true)))).toEqual([
      { id: "a", gridRow: 3 },
    ]);
  });

  it("hides a slot while too few items are loaded and more are coming", () => {
    expect(resolveRichSlots([promo("a", 2)], layout(7, true))).toEqual([]);
  });

  it("places a slot at the end when the list is complete but too short", () => {
    expect(rows(resolveRichSlots([promo("a", 2)], layout(3, false)))).toEqual([
      { id: "a", gridRow: null },
    ]);
  });

  it("renders nothing when there are no items", () => {
    expect(resolveRichSlots([promo("a", 1)], layout(0, false))).toEqual([]);
  });

  it("drops slots with an invalid afterRow", () => {
    const slots = [promo("zero", 0), promo("negative", -1), promo("fraction", 1.5)];
    expect(resolveRichSlots(slots, layout(20, false))).toEqual([]);
  });

  it("orders slots by afterRow and offsets later rows by the slots above them", () => {
    const slots = [promo("later", 4), promo("earlier", 1)];
    expect(rows(resolveRichSlots(slots, layout(20, false)))).toEqual([
      { id: "earlier", gridRow: 2 },
      { id: "later", gridRow: 6 },
    ]);
  });

  it("stacks slots that share an afterRow instead of overlapping them", () => {
    const slots = [promo("first", 2), promo("second", 2)];
    expect(rows(resolveRichSlots(slots, layout(20, false)))).toEqual([
      { id: "first", gridRow: 3 },
      { id: "second", gridRow: 4 },
    ]);
  });

  it("keeps the slot's type and props", () => {
    const [resolved] = resolveRichSlots([promo("a", 1)], layout(4, true));
    expect(resolved).toMatchObject({ type: "promoBanner", props: { title: "a" } });
  });
});
