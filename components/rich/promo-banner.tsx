import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PromoBannerProps } from "@/lib/rich-slots";

export function PromoBanner({ title, description, cta }: PromoBannerProps) {
  return (
    <Card className="bg-primary text-primary-foreground">
      <CardContent className="flex flex-col items-start gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="text-sm opacity-80">{description}</p>
        </div>
        {cta && (
          <Link href={cta.href} className={buttonVariants({ variant: "secondary" })}>
            {cta.label}
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
