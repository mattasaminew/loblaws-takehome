"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ProductFilters } from "@/lib/types";

const ALL_CATEGORIES = "all";

type FilterBarProps = {
  categories: readonly string[];
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
  onClear: () => void;
};

export function FilterBar({ categories, filters, onChange, onClear }: FilterBarProps) {
  const labelId = useId();
  const items = [
    { value: ALL_CATEGORIES, label: "All categories" },
    ...categories.map((category) => ({ value: category, label: category })),
  ];
  const hasActiveFilters = filters.category !== null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span id={labelId} className="text-sm font-medium">
        Category
      </span>
      <Select
        items={items}
        value={filters.category ?? ALL_CATEGORIES}
        onValueChange={(value) =>
          onChange({ category: value === null || value === ALL_CATEGORIES ? null : value })
        }
      >
        <SelectTrigger aria-labelledby={labelId} className="min-w-48 capitalize">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className="capitalize">
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="button" variant="ghost" onClick={onClear} disabled={!hasActiveFilters}>
        Clear filters
      </Button>
    </div>
  );
}
