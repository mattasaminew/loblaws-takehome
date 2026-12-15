import { ProductTile } from "@/components/product-tile";
import { RichSlotRenderer } from "@/components/rich/registry";
import type { GridColumns, ResolvedSlot, SlotPlacement } from "@/lib/rich-slots";
import type { Product } from "@/lib/types";

/** Shared with the skeleton so loading and loaded layouts match. */
export const productGridClassName =
  "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4";

/** Must match the column counts in `productGridClassName`. */
export const GRID_COLUMNS = { base: 2, md: 3, lg: 4 } as const satisfies GridColumns;

/** Tiles in the first row (at the widest layout) load their images eagerly. */
const EAGER_TILE_COUNT = GRID_COLUMNS.lg;

/**
 * Static classes; the per-breakpoint values arrive as CSS variables via
 * inline style (Tailwind can't generate class names built at runtime).
 */
const slotClassName =
  "col-span-full [display:var(--slot-display)] [grid-row:var(--slot-row)] " +
  "md:[display:var(--slot-display-md)] md:[grid-row:var(--slot-row-md)] " +
  "lg:[display:var(--slot-display-lg)] lg:[grid-row:var(--slot-row-lg)]";

type SlotStyle = Record<`--slot-${string}`, string>;

const toDisplay = (placement: SlotPlacement) => (placement === "hidden" ? "none" : "block");
/** "end" and "hidden" auto-place; slots come after the products in the DOM, so "end" lands last. */
const toRow = (placement: SlotPlacement) =>
  typeof placement === "number" ? String(placement) : "auto";

function slotStyle({ placement }: ResolvedSlot): SlotStyle {
  return {
    "--slot-display": toDisplay(placement.base),
    "--slot-row": toRow(placement.base),
    "--slot-display-md": toDisplay(placement.md),
    "--slot-row-md": toRow(placement.md),
    "--slot-display-lg": toDisplay(placement.lg),
    "--slot-row-lg": toRow(placement.lg),
  };
}

type ProductGridProps = {
  products: readonly Product[];
  /** Full-width content, already resolved to per-breakpoint rows by `resolveRichSlots`. */
  slots?: readonly ResolvedSlot[];
};

/**
 * Presentational only: renders the products and slots it's given, no fetching.
 * Slots span every column and sit on an explicit grid row per breakpoint;
 * products auto-place around them, so nothing is measured in JS.
 */
export function ProductGrid({ products, slots = [] }: ProductGridProps) {
  return (
    <ul className={productGridClassName}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductTile product={product} eager={index < EAGER_TILE_COUNT} />
        </li>
      ))}
      {slots.map((slot) => (
        <li key={`slot-${slot.id}`} className={slotClassName} style={slotStyle(slot)}>
          <RichSlotRenderer slot={slot} />
        </li>
      ))}
    </ul>
  );
}
