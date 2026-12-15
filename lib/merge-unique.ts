/**
 * Appends `next` to `prev`, skipping any item whose id has already been seen.
 * Order is preserved and the first occurrence of an id wins.
 */
export function mergeUniqueById<T extends { id: number }>(
  prev: readonly T[],
  next: readonly T[],
): T[] {
  const seen = new Set(prev.map((item) => item.id));
  const merged = [...prev];
  for (const item of next) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }
  return merged;
}
