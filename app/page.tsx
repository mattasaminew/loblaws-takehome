import { Suspense } from "react";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { ProductListing } from "@/components/product-listing";
import { getProducts } from "@/lib/api";

async function ProductResults() {
  const products = await getProducts();
  return <ProductListing products={products} />;
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Products</h1>
      {/* ProductListing reads useSearchParams, so it must sit inside Suspense. */}
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductResults />
      </Suspense>
    </main>
  );
}
