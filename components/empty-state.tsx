import type { ReactNode } from "react";
import { PackageSearch } from "lucide-react";

type EmptyStateProps = {
  title?: string;
  description?: string;
  /** Optional call to action, e.g. a "Clear filters" button. */
  action?: ReactNode;
};

export function EmptyState({
  title = "No products found",
  description = "Try adjusting your filters.",
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-16 text-center">
      <PackageSearch className="size-10 text-muted-foreground" aria-hidden />
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}
