import Image from "next/image";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

type ProductTileProps = {
  product: Product;
  /** Load the image eagerly (for tiles above the fold). */
  eager?: boolean;
};

export function ProductTile({ product, eager = false }: ProductTileProps) {
  const { title, price, category, image, rating } = product;

  return (
    <Card className="h-full">
      <div className="relative mx-(--card-spacing) aspect-square rounded-lg bg-white">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          loading={eager ? "eager" : "lazy"}
          className="object-contain p-4"
        />
      </div>

      <CardHeader>
        <Badge variant="secondary" className="capitalize">
          {category}
        </Badge>
        <CardTitle>
          <h3 className="line-clamp-2" title={title}>
            {title}
          </h3>
        </CardTitle>
      </CardHeader>

      <CardContent className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="text-lg font-semibold">{formatPrice(price)}</span>
        <span
          role="img"
          aria-label={`Rated ${rating.rate} out of 5 from ${rating.count} reviews`}
          className="flex items-center gap-1 text-muted-foreground"
        >
          <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
          {rating.rate}
          <span className="text-xs">({rating.count})</span>
        </span>
      </CardContent>

      <CardFooter>
        {/* No cart functionality is in scope; the button is intentionally inert. */}
        <Button type="button" className="w-full" aria-label={`Add ${title} to cart`}>
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
