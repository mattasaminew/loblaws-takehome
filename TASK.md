# TASK.md: Product Listing Page

Plan for the PLP take-home (see `ASSIGNMENT.md`). Each task is a vertical slice that leaves the app runnable and shows visible progress.

## Ground rules

- Work one task at a time. **Stop for review** when a task is done. Fill in its Review notes before moving on.
- TDD for pure logic only (red → green → refactor; show the failing run). UI is checked in the browser.
- Keep changes inside the files each task lists; ask before touching others. No new dependencies or shadcn components without asking.
- Work on `main`; ask before committing.
- Verify every task with `npm test`, `npm run lint`, and a browser check at mobile (~375px) and desktop (~1280px) widths.

## Key decisions

1. **Fetch once, page on the client.** The Fake Store API returns a static list of 20 products with no offset or cursor. We fetch it once in a Server Component, cache it with `'use cache'` + `cacheLife('hours')`, and filter and paginate it on the client. **This only works because the list is tiny.** The whole catalog ships in the RSC payload, and data may be up to an hour stale.
2. **An async seam keeps that swappable.** All reads go through `fetchProductPage({ filters, offset, limit }) → Promise<{ items, nextOffset }>`. Today it slices an in-memory array behind a fake delay. Moving to a real paginated API or a route handler only changes this function; hooks and components stay the same.
3. **Rich content uses CSS grid placement.** A rich slot gets inline `gridColumn: '1 / -1'` and `gridRow: afterRow + 1`. Products auto-place around it at any column count, so there's no column maths in JS. A pure `resolveRichSlots` decides *whether* a slot can render yet, so it never sits after empty rows.
4. **Vitest** is added as the only new dev dependency, for the TDD'd pure logic.
5. **`cacheComponents: true` is on (Next 16.5).** Anything reading `searchParams` or `useSearchParams` sits inside `<Suspense>`. Read the relevant page in `node_modules/next/dist/docs/` before writing Next.js code.

### Data model (reference)

```ts
type Product = {
  id: number; title: string; price: number; description: string;
  category: string; image: string; rating: { rate: number; count: number };
};
type ProductFilters = { category: string | null };
type ProductPage = { items: Product[]; nextOffset: number | null };
```

---

## Task 1: Project setup and data layer

**Goal:** A cached, validated product list on the server and an async, page-shaped seam that the rest of the app reads through. The page renders a plain list of the first page to show it works end to end.

### Requirements
- Add `vitest` (devDependency), a `"test": "vitest run"` script, and `vitest.config.ts` with the `@` alias set by hand (no extra plugin).
- `next.config.ts`: add `images.remotePatterns` for `https://fakestoreapi.com/img/**`.
- `lib/types.ts`: `Product`, `ProductFilters`, `ProductPage`.
- `lib/parse-products.ts`: `parseProducts(json: unknown): Product[]`. A hand-written guard narrows `unknown` (no `any`, no zod). It throws on a non-array and drops or throws on malformed items (pick one and document it).
- `lib/api.ts`: `getProducts()`, server-only. It fetches `https://fakestoreapi.com/products`, throws on a non-OK response, runs `parseProducts`, and uses `'use cache'` + `cacheLife('hours')`.
- `lib/paginate.ts`: `paginate<T>(items, offset, limit) → { items: T[]; nextOffset: number | null }`.
- `lib/product-source.ts`: `createProductSource(products, { delayMs, failRate? })` returns `fetchProductPage({ filters, offset, limit })`. In Task 1 it ignores `filters`; Task 3 wires them in. The delay simulates the network.
- `app/page.tsx`: replace the boilerplate. Call `getProducts()` and render the first page as a simple list (styled properly in Task 2).
- `app/layout.tsx`: real title and description metadata.

### Files
`package.json`, `vitest.config.ts`, `next.config.ts`, `lib/types.ts`, `lib/parse-products.ts`, `lib/api.ts`, `lib/paginate.ts`, `lib/product-source.ts`, `app/page.tsx`, `app/layout.tsx`

### Tests (TDD)
- `lib/parse-products.test.ts`: valid payload → products; non-array → throws; item missing or with a wrongly typed field → handled per the chosen rule.
- `lib/paginate.test.ts`: first page; middle page; last page returns `nextOffset: null`; offset past the end → empty items with `null`; exact multiple of `limit` → `null` on the final page.
- `lib/product-source.test.ts`: returns the page for an offset and limit; resolves after the delay (fake timers); walking pages until `nextOffset === null` yields every product exactly once.

### Acceptance criteria
- [x] `npm test` runs and passes; `npm run lint` is clean.
- [x] The page shows product titles from the API (first page only).
- [ ] Only one request to Fake Store per cache lifetime. Reloading does not refetch. *(Relies on `'use cache'` + `cacheLife('hours')`; not observed directly.)*
- [x] No `any` anywhere; API JSON is typed as `unknown` until parsed.
- [x] No blocking-route warning in the dev overlay.

### Review notes
- **Dependencies:** added `vitest@^5.1.2`. Vitest 5 needs `@types/node` ^22 or >=24, so `@types/node` was bumped from `^20` to `^24` (approved).
- **Parse rule:** `parseProducts` throws on a non-array payload and **drops** malformed items, so one bad record doesn't break the page. It also strips unknown fields.
- **Types:** `lib/types.ts` adds a generic `Page<T>`, `ProductPageQuery` and `FetchProductPage` alongside the planned types, so the seam's contract is a named type.
- **`PAGE_SIZE = 8`** lives in `lib/product-source.ts`.
- **Failure simulation:** `failRate` uses `Math.random`, so the demo can force load errors (Task 4).
- **Images:** `remotePatterns` uses the `new URL(...)` form supported by this Next version.
- **Follow-up:** the body renders in a serif font because `app/layout.tsx` has no `font-sans` (the old boilerplate page set it). Fix in Task 2, which touches `layout.tsx` (outside Task 2's listed files).

---

## Task 2: Product tile, grid and states

**Goal:** A responsive grid of reusable, equal-height tiles, plus loading, empty and error states.

### Requirements
- `ProductTile` composes `Card`, `Button` and optionally `Badge` (category). It shows the image (`next/image`), title, price, rating (stars or `rate` + `(count)`) and an **Add to Cart** button.
  - Equal heights: fixed-aspect image box with `object-contain`, title `line-clamp-2`, card as a flex column with the button pinned to the bottom (`mt-auto`).
  - Add to Cart is a real `<button>` with no cart behaviour (out of scope per the brief).
  - Price formatted with `Intl.NumberFormat` (USD).
- `ProductGrid` is presentational only: it takes `products` (and later `slots`) and renders. **No fetching.** Responsive columns, e.g. 2 on mobile, 3 on md, 4 on lg (static Tailwind classes).
- `ProductGridSkeleton` uses `Skeleton` tiles that match the tile shape. It's used as the Suspense fallback.
- `EmptyState`: a message plus an optional action slot (Task 3 passes "Clear filters").
- `app/error.tsx`: a client error boundary using `Alert`, with a **Try again** button (`reset`).
- `app/page.tsx`: wrap the data-reading part in `<Suspense fallback={<ProductGridSkeleton />}>`.

### Files
`components/product-tile.tsx`, `components/product-grid.tsx`, `components/product-grid-skeleton.tsx`, `components/empty-state.tsx`, `app/error.tsx`, `app/page.tsx`

### Tests
None (UI is checked in the browser). Optionally `lib/format.ts` (`formatPrice`) with a test if extracted.

### Acceptance criteria
- [x] Tiles in a row are the same height regardless of title length or image aspect. *(All 461px at 1280px wide, all 355px at 375px.)*
- [x] The grid reflows from 2 to 4 columns across widths; no horizontal scroll on mobile.
- [x] The skeleton shows while loading. *(Checked by rendering it directly; with cached data it only flashes on a cold load.)*
- [x] Breaking the API URL temporarily shows the error boundary; Try again recovers once fixed.
- [x] An empty product list shows the empty state.
- [x] Images load through `next/image` without config errors.

### Review notes
- **Next 16.5 API difference:** `error.tsx` receives `retry` (not `reset`) and `error: unknown`. Used as documented.
- **`priority` is deprecated** on `next/image` in Next 16. The first 4 tiles use `loading="eager"` instead.
- **Empty state placement:** the page (later `ProductListing`) decides between `EmptyState` and `ProductGrid`, so the grid stays a pure "render what you're given" component.
- **`formatPrice`** was extracted to `lib/format.ts` and test-driven (3 tests).
- **Accessibility:** tiles are `<li>` in a `<ul>`; titles are `<h3>`; the rating has an `aria-label`; Add to Cart has an `aria-label` naming the product and is intentionally inert.
- **Small layout fix:** the price and rating row wraps on narrow screens.
- **Testing note:** the browser window couldn't be resized, so the mobile check used a 375px same-origin iframe.
- **Font:** the body uses the browser default serif. Reviewed and left as is.

---

## Task 3: Filters

**Goal:** Filter by category, apply and clear without a page refresh, with the state in the URL.

### Requirements
- `lib/filters.ts`:
  - `parseFilters(params: URLSearchParams) → ProductFilters` (reads `?category=`; empty becomes `null`).
  - `filterProducts(products, filters) → Product[]`.
  - `getCategories(products) → string[]`: unique and sorted, derived from the data (no second API call).
- Wire `filters` into `fetchProductPage`: filter first, then paginate.
- `ProductListing` (client component) reads filters with `useSearchParams` (inside `<Suspense>`), owns listing state, and renders `FilterBar` + `ProductGrid`.
- `FilterBar` composes `Select` (All plus categories) and a **Clear filters** `Button` (disabled when nothing is set).
  - Updates the URL with `router.replace(`?${params}`, { scroll: false })`, not push.
- **Changing the filter resets pagination** (key the listing on the serialized filters).
- An unknown category in the URL shows the empty state with a Clear filters action.

### Files
`lib/filters.ts`, `lib/product-source.ts`, `components/filter-bar.tsx`, `components/product-listing.tsx`, `app/page.tsx`

### Tests (TDD)
- `lib/filters.test.ts`: `parseFilters` (missing, empty, present); `filterProducts` (null → all, category → only matches, unknown → empty); `getCategories` (unique, sorted).
- Extend `lib/product-source.test.ts`: filtered pages contain only matches, and `nextOffset` is based on the filtered length.

### Acceptance criteria
- [x] Selecting a category updates the grid and URL with no full reload. *(A `window` marker survived the filter change.)*
- [x] Clear filters restores all products and removes the query param.
- [x] Loading `/?category=electronics` directly shows the filtered results (shareable URL). *(Checked with `?category=jewelery`.)*
- [x] `/?category=nope` shows the empty state; clearing recovers.
- [x] The back button isn't filled with one entry per filter change. *(`history.length` stayed the same.)*

### Review notes
- **Change from plan:** the URL is written with `window.history.replaceState`, not `router.replace`. Next syncs native history calls into `useSearchParams`, so a filter change costs no server round trip or RSC request, which keeps filtering fully client-side.
- **Where the logic lives:** `useProductFilters` is a small hook kept inside `product-listing.tsx` (no new file outside the task's list). It reads with `parseFilters`, writes with `filtersToQueryString`, and could move to `hooks/` later.
- **Pagination reset:** the listing currently shows the first page of the filtered list, recomputed on each change, so it resets trivially. The `key`-based reset arrives with the stateful hook in Task 4.
- **Tradeoff:** because `ProductListing` reads `useSearchParams`, the initial HTML contains the skeleton and products render on the client (Cache Components prerenders the rest of the route). Reading the `searchParams` page prop on the server would put products in the HTML but make the route dynamic. **Reviewed: accepted, but it must be called out in the README (Task 6).**
- **Extras:** a "Showing X of Y products" line with `aria-live="polite"`, so filter results are announced. The empty state includes its own Clear filters action.
- **Known quirk:** an unknown category shows its raw value in the select trigger ("nope"). Acceptable, since the empty state explains it.
- **Tests:** `lib/filters.ts` has 9 tests, plus one new `product-source` test for filter-then-paginate. 29 tests in total.

---

## Task 4: Infinite scroll

**Goal:** Show more products progressively as the user scrolls, with no duplicates, stopping at the end. This is a simulated infinite scroll over the in-memory list through the async seam. Virtualization is not needed for 20 items.

### Requirements
- `lib/merge-unique.ts`: `mergeUniqueById(prev, next)` appends only unseen ids and keeps the order.
- `hooks/use-infinite-products.ts`: `useInfiniteProducts(fetchProductPage, filters, pageSize = 8)` returns `{ items, status: 'idle' | 'loading' | 'error', hasMore, loadMore, retry }`.
  - Loads the first page on mount and on filter change.
  - **Race guard:** ignore responses from a previous filter or request (request id or `ignore` flag).
  - Never runs two `loadMore` calls at once; no-op when `!hasMore`.
- `LoadMoreSentinel`: an `IntersectionObserver` on a sentinel below the grid calls `loadMore`.
  - **Re-check after each load.** If the sentinel is still visible (the first page didn't fill the viewport), load again; IO won't fire on its own.
  - **Load more button** fallback for keyboard and accessibility users.
- States at the list's foot: loading indicator (a skeleton row or spinner), **inline error with Retry** (using the source's `failRate` for the demo), and an "end of results" line when `hasMore` is false.
- Page size of 8 (2 rows at 4 columns).

### Files
`lib/merge-unique.ts`, `hooks/use-infinite-products.ts`, `components/load-more-sentinel.tsx`, `components/product-listing.tsx`

### Tests (TDD)
- `lib/merge-unique.test.ts`: appends new; skips duplicates already in `prev`; skips duplicates within `next`; keeps order.

### Acceptance criteria
- [x] Scrolling to the bottom loads the next page after the simulated delay; it stops at 20 with "end of results". *(8 → 16 → 20; further scrolls do nothing.)*
- [x] No duplicate ids in the DOM, even with fast scrolling or a double-clicked Load more. *(A double click loaded one page: 16 tiles, 16 unique.)*
- [x] Changing the filter mid-load never shows products from the old filter. *(Switched to jewelery while page 2 was loading: only 4 jewelery tiles.)*
- [x] On a tall screen, pages keep loading until the viewport is filled or the list ends. *(Cards shrunk with injected CSS: 8 → 16 → 20 with no scrolling.)*
- [x] A forced load failure shows the inline error; Retry continues from the same offset.
- [x] Load more works by keyboard (focus + Enter).
- [x] Note for the demo: filtered categories (4–6 items) fit in one page, so infinite scroll is best shown on "All".

### Review notes
- **Design choice:** page 1 is seeded synchronously from the server data (`initialPage`). Only later pages go through the async `fetchProductPage` seam with its 600ms simulated delay. Without this, every filter change would flash a skeleton. A real API would work the same way: the server renders page 1 and the client fetches the rest.
- **Race guard:** two layers. (1) `FilteredResults` is keyed on the filter query string, so a filter change remounts it and resets all pagination state. (2) The hook's `active` ref drops responses that land after unmount. An `inFlight` ref blocks concurrent `loadMore` calls (the double-click case).
- **Re-check gotcha:** `LoadMoreSentinel` recreates its observer whenever `enabled` flips back to true. A new IntersectionObserver reports the current state immediately, so a still-visible sentinel triggers the next page without a scroll. `rootMargin: 200px` starts loading slightly before the bottom.
- **Errors:** on failure the sentinel unmounts, so it can't loop on retries, and an inline destructive `Alert` with **Retry** replaces it. Retry reuses the unchanged `nextOffset`.
- **Demo knob:** `SIMULATED_FAIL_RATE` (currently 0) and `SIMULATED_DELAY_MS` are constants at the top of `components/product-listing.tsx`. Set the fail rate to e.g. 0.3 to demo Retry.
- **Total count:** "Showing X of Y" takes Y from the local filtered list. A real paginated API would need to return a total.
- **Testing notes:** a same-origin iframe isn't a valid way to test the tall-viewport case, because the iframe's IntersectionObserver is clipped by the top-level viewport. Injected CSS was used instead. The error path was tested deterministically by stubbing `Math.random` in the page (with the fail rate temporarily set to 0.5, then reverted).
- **Files:** as planned. `useProductFilters` remains inside `product-listing.tsx`.

---

## Task 5: Rich content from config

**Goal:** Insert full-width content into the grid at a configured row, driven by local config, without changing grid rendering logic when the position or type changes.

### Requirements
- `lib/rich-slots.ts`:
  - Types: a discriminated union, e.g. `RichSlot = { id: string; type: 'promoBanner'; afterRow: number; props: PromoBannerProps } | { …; type: 'sectionHeader'; props: SectionHeaderProps }`.
  - `resolveRichSlots(slots, { itemCount, maxColumns, hasMore }) → ResolvedSlot[]` (each with `gridRow`).
    - A slot renders when `itemCount >= afterRow * maxColumns` (enough items to fill the rows above it at the widest layout), **or** when `!hasMore` (list complete). In that case it goes after the last row, so it never sits after empty rows.
    - Invalid `afterRow` (< 1) is dropped; output is sorted by row.
- `lib/rich-content.config.ts`: e.g. a promo banner after row 2. **This is the file to edit in the demo.**
- `components/rich/promo-banner.tsx`: a simple full-width banner (Card or Alert based).
- `components/rich/registry.tsx`: `{ promoBanner: PromoBanner, … } satisfies Record<RichSlot['type'], ComponentType<…>>`, so adding a type without registering it is a type error.
- `ProductGrid` renders products plus resolved slots. Each slot is wrapped in a div with inline `style={{ gridColumn: '1 / -1', gridRow }}` (**no Tailwind classes built from variables**). Don't use `grid-auto-flow: dense`.
- `maxColumns` comes from one shared constant that matches the grid's largest breakpoint.
- **Stretch goal (only if time allows):** `components/rich/section-header.tsx` as a second registered type, to show the extension point.

### Files
`lib/rich-slots.ts`, `lib/rich-content.config.ts`, `components/rich/promo-banner.tsx`, `components/rich/registry.tsx`, `components/rich/section-header.tsx` (stretch), `components/product-grid.tsx`, `components/product-listing.tsx`

### Tests (TDD)
- `lib/rich-slots.test.ts`: slot renders when enough items are loaded; is hidden while too few are loaded and more are coming; renders at the end when the list is complete and short; `gridRow === afterRow + 1` in the normal case; invalid `afterRow` is dropped; multiple slots are sorted by row.

### Acceptance criteria
- [x] The banner appears after row 2 on desktop and after row 2 on mobile (with fewer items above it). *(Desktop: after 8 items; 375px: after 4.)*
- [x] Changing `afterRow` in the config moves the banner with **no changes** to `ProductGrid`. *(Set to 1: banner after row 1; reverted to 2.)*
- [x] It works with a filter applied (short list → banner at the end, no empty-row gap) and during infinite scroll (it doesn't appear early and then jump). *(Jewelery with 4 items and electronics with 6: both slots after the last row. At 8 loaded items the `afterRow: 4` header stayed hidden, then appeared at grid row 6 once 16 had loaded.)*
- [x] Adding a new type only touches the union, the registry and the new component. *(Shown by the `sectionHeader` stretch type.)*

### Review notes
- **Final layout (all 20 loaded, desktop, with `sectionHeader` enabled):** 2 product rows, promo banner, 2 product rows, section header, last product row.
- **Addition beyond plan, slot stacking:** `resolveRichSlots` offsets each slot's `gridRow` by the slots already placed above it. Without this, two slots with the same `afterRow` would overlap in one grid cell, and a later slot would land one product row too early. Covered by 2 extra tests (8 rich-slot tests in total).
- **Typing:** slot types come from a `RichSlotPropsMap`, so `RichSlot` is a mapped discriminated union. The registry is typed `{ [K in RichSlotType]: ComponentType<RichSlotPropsMap[K]> }`, and `RichSlotRenderer<K>` looks up the component with **no casts**. A missing or mistyped registration is a compile error.
- **To add a type:** add its props to `RichSlotPropsMap`, write the component, register it in `components/rich/registry.tsx`, and use it in `lib/rich-content.config.ts`. `ProductGrid` and `resolveRichSlots` don't change.
- **Grid mechanics:** slots render after the products in the DOM as `<li style={{ gridColumn: '1 / -1', gridRow }}>`. `gridRow: null` means auto-placement after the last product. `MAX_GRID_COLUMNS = 4` lives next to `productGridClassName` in `product-grid.tsx` and must be kept in sync with it.
- **Stretch goal done, staged for the demo:** `sectionHeader` was built and verified at `afterRow: 4`. It's now **commented out** in `RichSlotPropsMap`, the registry and the config, so it can be enabled live to show how a type is added. `components/rich/section-header.tsx` stays in place. Its unused import in `registry.tsx` gives one lint warning until it's enabled. Its subtitle avoids "keep scrolling" copy, because on short filtered lists it falls to the end.
- **CTA:** the promo's "Shop electronics" is a `next/link` to `/?category=electronics`. It filters client-side with no reload.
- **Known limitations (for the README):**
  - Slots show on every filter, e.g. the electronics promo still appears on the electronics page. A per-slot condition such as `showWhen` would fix it.
  - DOM and tab order put slots after all products, while visual order puts them mid-grid.
  - ~~Gating uses the widest column count, so on mobile a slot may wait for more items than strictly needed.~~ This turned out to be a bug; see the post-review fix below.
- **Post-review bug fix (found in review):**
  - **Symptom:** on mobile, with the electronics filter (6 items), the banner rendered at the end (after row 3) instead of after row 2.
  - **Cause:** placement was decided once using only the widest column count (6 < 2 × 4), and that "end" decision applied at every breakpoint.
  - **Fix:** `resolveRichSlots(slots, { itemCount, columns: { base, md, lg }, hasMore })` now runs the same algorithm per breakpoint. It returns `placement: { base, md, lg }`, where each value is a row number, `"end"` or `"hidden"`.
  - **Rendering:** `ProductGrid` applies the placement with fixed classes (`[grid-row:var(--slot-row)] md:[grid-row:var(--slot-row-md)] lg:…`, plus matching `display` variables), with values passed through inline `style`. No class names are built from variables, and nothing is measured in JS.
  - **Columns constant:** `GRID_COLUMNS = { base: 2, md: 3, lg: 4 }` replaces `MAX_GRID_COLUMNS`.
  - **Tests:** rewritten for the per-breakpoint API. 10 rich-slot tests, starting with the reported case; 44 tests in total.
  - **Verified:**
    - Electronics: after row 2 at 375px and 800px, and after the last partial row at 1280px.
    - Jewelery: no gaps at any width.
    - All products: after row 2 at every width, including through infinite scroll at 2 columns.

---

## Task 6: Documentation

**Goal:** A README that lets a reviewer run the project and understand the decisions, and doubles as the demo script.

### Requirements
- Replace the create-next-app README with:
  - **Setup:** Node version, `npm install`, `npm run dev`, `npm test`, `npm run lint`.
  - **AI tools used** and how they were used (planning, TDD loop, review), as the brief requires.
  - **Architecture:** data flow (server fetch → cache → seam → hook → presentational components) and the folder layout.
  - **Rich content:** how to change the insertion row, and how to add a new type (union → component → registry).
  - **Tradeoffs and known limitations:**
    - Client-side pagination only works because the list is small.
    - Data can be up to an hour stale (the cache lifetime).
    - Infinite scroll is simulated.
    - Rich slot rules: placement by row number, plus the gating rule when there are few items or the list is complete.
    - DOM and tab order of rich content differ from the visual order.
    - Add to Cart is a no-op.
    - No component or end-to-end tests.
  - **What I'd do with more time.**
- Pull content from each task's Review notes.

### Files
`README.md`

### Tests
None.

### Acceptance criteria
- [x] A fresh clone runs by following the README alone. *(Cloned into a scratch folder: `npm ci`, `npm test` with 42 passing, `npm run lint` and `npm run build` all succeed.)*
- [x] Covers setup, AI tools and limitations (all three are submission requirements).
- [x] No credentials or personal data.

### Review notes
- **Node requirement:** the README states Node 22.12+. Next needs >=20.9, but Vitest 5 needs `^22.12 || ^24 || >=26`.
- **Production build:** first run this session. `/` is prerendered static with a 1h revalidate and 1d expiry, matching `cacheLife('hours')`.
- **Install warning:** `npm ci` warns that some packages' install scripts weren't approved (npm 11's install-scripts gate). Install, tests and build still succeed, so it isn't mentioned in the README.
- **Lint warning:** one, the unused `SectionHeader` import in `registry.tsx`, which goes away when the staged type is enabled.
- **AI tools section:** lists Claude Code and Claude in Chrome. Add any other tools used outside this session before submitting.
- **Skeleton tradeoff:** called out in the README, as requested in the Task 3 review.
