export type PromoBannerProps = {
  title: string;
  description: string;
  cta?: { label: string; href: string };
};

export type SectionHeaderProps = {
  title: string;
  subtitle?: string;
};

/**
 * One entry per rich content type. Adding a type means adding it here,
 * writing its component, and registering it in `components/rich/registry.tsx`.
 */
export type RichSlotPropsMap = {
  promoBanner: PromoBannerProps;
  // sectionHeader: SectionHeaderProps;
};

export type RichSlotType = keyof RichSlotPropsMap;

export type RichSlotOf<K extends RichSlotType> = {
  id: string;
  type: K;
  /** Insert after this many product rows (1-based). */
  afterRow: number;
  props: RichSlotPropsMap[K];
};

/** Discriminated union of every slot type. */
export type RichSlot = { [K in RichSlotType]: RichSlotOf<K> }[RichSlotType];

export type Breakpoint = "base" | "md" | "lg";

/** Column count of the product grid at each breakpoint. */
export type GridColumns = Record<Breakpoint, number>;

/**
 * Where a slot goes at one breakpoint: an explicit CSS grid row,
 * "end" (auto-placed after the last product) or "hidden".
 */
export type SlotPlacement = number | "end" | "hidden";

export type ResolvedSlot = RichSlot & {
  placement: Record<Breakpoint, SlotPlacement>;
};

type GridState = {
  itemCount: number;
  columns: GridColumns;
  hasMore: boolean;
};

const BREAKPOINTS: readonly Breakpoint[] = ["base", "md", "lg"];

/**
 * Placement at a single column count. A slot goes on row `afterRow + 1`
 * (shifted down by slots placed above it) once enough items fill its rows.
 * Until then it's hidden, unless the list is complete, in which case it goes
 * after the last product. So it never sits after empty rows, and never
 * appears early then jumps while infinite scroll loads more.
 */
function placeAtColumns(
  sortedSlots: readonly RichSlot[],
  itemCount: number,
  columns: number,
  hasMore: boolean,
): Map<RichSlot, SlotPlacement> {
  const placements = new Map<RichSlot, SlotPlacement>();
  let placedAbove = 0;
  for (const slot of sortedSlots) {
    if (itemCount >= slot.afterRow * columns) {
      placements.set(slot, slot.afterRow + placedAbove + 1);
      placedAbove += 1;
    } else {
      placements.set(slot, hasMore ? "hidden" : "end");
    }
  }
  return placements;
}

/**
 * Decides where each slot renders at every breakpoint. Placement is computed
 * per column count, because the same items fill a different number of rows
 * on mobile (2 columns) than on desktop (4). Slots hidden everywhere are omitted.
 */
export function resolveRichSlots(
  slots: readonly RichSlot[],
  { itemCount, columns, hasMore }: GridState,
): ResolvedSlot[] {
  if (itemCount === 0) return [];

  const sorted = slots
    .filter((slot) => Number.isInteger(slot.afterRow) && slot.afterRow >= 1)
    .sort((a, b) => a.afterRow - b.afterRow);

  const byBreakpoint = {
    base: placeAtColumns(sorted, itemCount, columns.base, hasMore),
    md: placeAtColumns(sorted, itemCount, columns.md, hasMore),
    lg: placeAtColumns(sorted, itemCount, columns.lg, hasMore),
  };

  return sorted
    .map((slot) => ({
      ...slot,
      placement: {
        base: byBreakpoint.base.get(slot) ?? "hidden",
        md: byBreakpoint.md.get(slot) ?? "hidden",
        lg: byBreakpoint.lg.get(slot) ?? "hidden",
      },
    }))
    .filter((slot) => BREAKPOINTS.some((bp) => slot.placement[bp] !== "hidden"));
}
