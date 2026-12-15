import { ProductTile } from "@/components/product-tile";
import { RichSlotRenderer } from "@/components/rich/registry";
import type { ResolvedSlot } from "@/lib/rich-slots";
import type { Product } from "@/lib/types";

/** Shared with the skeleton so loading and loaded layouts match. */
export const productGridClassName =
  "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4";

/** Must match the widest column count in `productGridClassName`. */
export const MAX_GRID_COLUMNS = 4;

/** Tiles in the first row (at the widest layout) load their images eagerly. */
const EAGER_TILE_COUNT = 4;

type ProductGridProps = {
  products: readonly Product[];
  /** Full-width content, already resolved to grid rows by `resolveRichSlots`. */
  slots?: readonly ResolvedSlot[];
};

/**
 * Presentational only: renders the products and slots it's given, no fetching.
 * Slots span every column and sit on an explicit grid row; products auto-place
 * around them, so the column count never has to be known in JS.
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
        <li
          key={`slot-${slot.id}`}
          style={{ gridColumn: "1 / -1", gridRow: slot.gridRow ?? undefined }}
        >
          <RichSlotRenderer slot={slot} />
        </li>
      ))}
    </ul>
  );
}
