import { ProductTile } from "@/components/product-tile";
import type { Product } from "@/lib/types";

/** Shared with the skeleton so loading and loaded layouts match. */
export const productGridClassName =
  "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4";

/** Tiles in the first row (at the widest layout) load their images eagerly. */
const EAGER_TILE_COUNT = 4;

type ProductGridProps = {
  products: readonly Product[];
};

/** Presentational only: renders the products it's given, no fetching. */
export function ProductGrid({ products }: ProductGridProps) {
  return (
    <ul className={productGridClassName}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductTile product={product} eager={index < EAGER_TILE_COUNT} />
        </li>
      ))}
    </ul>
  );
}
