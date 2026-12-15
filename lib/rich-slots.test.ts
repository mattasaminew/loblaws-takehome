import { describe, expect, it } from "vitest";
import { resolveRichSlots, type RichSlot } from "./rich-slots";

function promo(id: string, afterRow: number): RichSlot {
  return { id, type: "promoBanner", afterRow, props: { title: id, description: "" } };
}

const COLUMNS = { base: 2, md: 3, lg: 4 };
const layout = (itemCount: number, hasMore: boolean) => ({
  itemCount,
  columns: COLUMNS,
  hasMore,
});

const placements = (slots: ReturnType<typeof resolveRichSlots>) =>
  slots.map((s) => ({ id: s.id, ...s.placement }));

describe("resolveRichSlots", () => {
  it("places a slot per breakpoint: after row 2 on mobile even when desktop has too few items", () => {
    // 6 complete items: 3 rows at 2 columns, 2 full rows at 3, 1.5 rows at 4.
    expect(placements(resolveRichSlots([promo("a", 2)], layout(6, false)))).toEqual([
      { id: "a", base: 3, md: 3, lg: "end" },
    ]);
  });

  it("places a slot on row `afterRow + 1` at every breakpoint once all rows above are filled", () => {
    expect(placements(resolveRichSlots([promo("a", 2)], layout(8, true)))).toEqual([
      { id: "a", base: 3, md: 3, lg: 3 },
    ]);
  });

  it("hides a slot at breakpoints whose rows aren't filled while more items are coming", () => {
    expect(placements(resolveRichSlots([promo("a", 2)], layout(4, true)))).toEqual([
      { id: "a", base: 3, md: "hidden", lg: "hidden" },
    ]);
  });

  it("omits a slot that is hidden at every breakpoint", () => {
    expect(resolveRichSlots([promo("a", 2)], layout(3, true))).toEqual([]);
  });

  it("places a slot at the end when the list is complete but too short at every breakpoint", () => {
    expect(placements(resolveRichSlots([promo("a", 2)], layout(3, false)))).toEqual([
      { id: "a", base: "end", md: "end", lg: "end" },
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
    expect(placements(resolveRichSlots(slots, layout(20, false)))).toEqual([
      { id: "earlier", base: 2, md: 2, lg: 2 },
      { id: "later", base: 6, md: 6, lg: 6 },
    ]);
  });

  it("stacks slots that share an afterRow instead of overlapping them", () => {
    const slots = [promo("first", 2), promo("second", 2)];
    expect(placements(resolveRichSlots(slots, layout(20, false)))).toEqual([
      { id: "first", base: 3, md: 3, lg: 3 },
      { id: "second", base: 4, md: 4, lg: 4 },
    ]);
  });

  it("keeps the slot's type and props", () => {
    const [resolved] = resolveRichSlots([promo("a", 1)], layout(4, true));
    expect(resolved).toMatchObject({ type: "promoBanner", props: { title: "a" } });
  });
});
