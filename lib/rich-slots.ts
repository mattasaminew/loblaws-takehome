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

export type ResolvedSlot = RichSlot & {
  /** Explicit CSS grid row, or null to auto-place after the last product. */
  gridRow: number | null;
};

type GridState = {
  itemCount: number;
  /** Column count at the widest breakpoint. */
  maxColumns: number;
  hasMore: boolean;
};

/**
 * Decides which slots can render and on which grid row.
 *
 * A slot is placed on row `afterRow + 1` (shifted down by any slots placed
 * above it) once enough items are loaded to fill its rows at the widest layout.
 * Until then it's hidden, unless the list is complete, in which case it goes
 * after the last product. That way a slot never sits after empty rows, and
 * never appears early then jumps while infinite scroll loads more.
 */
export function resolveRichSlots(
  slots: readonly RichSlot[],
  { itemCount, maxColumns, hasMore }: GridState,
): ResolvedSlot[] {
  if (itemCount === 0) return [];

  const valid = slots
    .filter((slot) => Number.isInteger(slot.afterRow) && slot.afterRow >= 1)
    .sort((a, b) => a.afterRow - b.afterRow);

  const resolved: ResolvedSlot[] = [];
  let placedAbove = 0;
  for (const slot of valid) {
    if (itemCount >= slot.afterRow * maxColumns) {
      resolved.push({ ...slot, gridRow: slot.afterRow + placedAbove + 1 });
      placedAbove += 1;
    } else if (!hasMore) {
      resolved.push({ ...slot, gridRow: null });
    }
  }
  return resolved;
}
