import { productGridClassName } from "@/components/product-grid";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function ProductTileSkeleton() {
  return (
    <Card className="h-full">
      <Skeleton className="mx-(--card-spacing) aspect-square" />
      <CardHeader>
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </CardHeader>
      <CardContent className="mt-auto flex justify-between">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-5 w-14" />
      </CardContent>
      <CardFooter>
        <Skeleton className="h-8 w-full" />
      </CardFooter>
    </Card>
  );
}

type ProductGridSkeletonProps = {
  count?: number;
};

export function ProductGridSkeleton({ count = 8 }: ProductGridSkeletonProps) {
  return (
    <div className={productGridClassName} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <ProductTileSkeleton key={i} />
      ))}
    </div>
  );
}
