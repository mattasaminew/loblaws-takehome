import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { ProductGrid } from "@/components/product-grid";
import { ProductGridSkeleton } from "@/components/product-grid-skeleton";
import { getProducts } from "@/lib/api";
import { paginate } from "@/lib/paginate";
import { PAGE_SIZE } from "@/lib/product-source";

async function ProductResults() {
  const products = await getProducts();
  const firstPage = paginate(products, 0, PAGE_SIZE);

  if (firstPage.items.length === 0) {
    return <EmptyState />;
  }

  return <ProductGrid products={firstPage.items} />;
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Products</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductResults />
      </Suspense>
    </main>
  );
}
