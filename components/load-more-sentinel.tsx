"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

type LoadMoreSentinelProps = {
  onLoadMore: () => void;
  /** False while loading, after an error, or once everything is shown. */
  enabled: boolean;
};

/**
 * Calls `onLoadMore` when the sentinel nears the viewport, with a button
 * fallback for keyboard users.
 *
 * The observer is recreated whenever `enabled` flips back to true. A new
 * observer reports the current intersection immediately, so if the sentinel
 * is still on screen after a page lands (short page, tall viewport) it loads
 * again instead of waiting for a scroll that never comes.
 */
export function LoadMoreSentinel({ onLoadMore, enabled }: LoadMoreSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!enabled || !node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onLoadMore();
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, onLoadMore]);

  return (
    <div ref={sentinelRef} className="flex justify-center">
      <Button type="button" variant="outline" onClick={onLoadMore} disabled={!enabled}>
        Load more
      </Button>
    </div>
  );
}
