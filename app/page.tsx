import { getProducts } from "@/lib/api";
import { paginate } from "@/lib/paginate";
import { PAGE_SIZE } from "@/lib/product-source";

export default async function Home() {
  const products = await getProducts();
  const firstPage = paginate(products, 0, PAGE_SIZE);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Products</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        Showing {firstPage.items.length} of {products.length}
      </p>
      <ul className="list-disc pl-6">
        {firstPage.items.map((product) => (
          <li key={product.id}>{product.title}</li>
        ))}
      </ul>
    </main>
  );
}
