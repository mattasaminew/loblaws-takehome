# Product Listing Page

A mock e-commerce product listing page built with Next.js (App Router), React, TypeScript, Tailwind and shadcn/ui, using data from the [Fake Store API](https://fakestoreapi.com/).

Features:
- A responsive grid of product tiles.
- A category filter stored in the URL.
- Infinite scroll.
- Config-driven rich content (a promo banner) inserted into the grid.
- Loading, empty and error states.

## Setup

Requirements: **Node.js 22.12+** (Vitest 5 needs `^22.12 || ^24 || >=26`; developed on Node 26) and npm.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest, single run
npm run lint     # ESLint
npm run build && npm start   # production build (/ is prerendered, revalidated hourly)
```

No environment variables or credentials are needed. The app reads the public Fake Store API.

## AI tools used

- **Claude Code (Claude Opus 5.5)** in the terminal for planning, implementation and review.
- **Claude in Chrome** (browser automation, driven by Claude Code) to verify each slice in a real browser. This covered layout measurements at desktop and mobile widths, URL and history behaviour, infinite-scroll edge cases, and error injection.

How they were used:
1. **Plan first.** I broke the brief into six vertical slices. The agent expanded them into [`TASK.md`](TASK.md) (requirements, files, tests, acceptance criteria and review notes per task) and challenged the plan before any code was written. The challenges included the infinite-scroll race condition, the IntersectionObserver re-check, and edge cases for placing rich content.
2. **One slice at a time, with a review stop.** The agent implemented a task, verified it (`npm test`, lint, typecheck, browser), wrote its findings into that task's *Review notes*, then stopped for my review. Each task was committed only after approval.
3. **Test-driven development for pure logic only.** Red, then green, then refactor, for data shaping, pagination and layout logic (`parseProducts`, `paginate`, filters, `mergeUniqueById`, `resolveRichSlots`). UI was checked in the browser instead (see [`AGENTS.md`](AGENTS.md)).
4. **Version-matched docs.** This project uses Next.js 16.5, so the agent read the docs bundled in `node_modules/next/dist/docs/` rather than relying on memory. This mattered: `error.tsx` receives `retry` rather than `reset`, `next/image` `priority` is deprecated, and Cache Components changes how caching works.

## Architecture

```
Fake Store API
   │  getProducts()   lib/api.ts: 'use cache' + cacheLife('hours'), response validated by parseProducts
   ▼
app/page.tsx (Server Component, inside <Suspense>)
   │  passes all products to the client
   ▼
ProductListing (client)         filters ⇄ URL (?category=) via useSearchParams + history.replaceState
   │  fetchProductPage = createProductSource(products)    ← the data seam (lib/product-source.ts)
   ▼
FilteredResults (key = filters) useInfiniteProducts: page 1 from the server data, later pages from the seam
   │  resolveRichSlots(config, { itemCount, columns, hasMore }) → placement per breakpoint
   ▼
ProductGrid (presentational)    ProductTile × n  +  rich slots placed by CSS grid row
```

| Folder | What's there |
|---|---|
| `lib/` | Pure logic and data: types, API fetch, parsing, pagination, filters, dedupe, rich-slot placement, config. Each pure module has a `*.test.ts` next to it. |
| `hooks/` | `useInfiniteProducts`: page accumulation, loading and error status, guards. |
| `components/` | Presentational components built from `components/ui` (shadcn). |
| `components/rich/` | Rich content components and their registry. |

### Key decisions

- **Fetch once and paginate on the client, behind an async seam.** The API returns a static list of 20 products with no offset or cursor. So the list is fetched once on the server, cached, and filtered and paginated in the browser. All reads go through `fetchProductPage({ filters, offset, limit }) → Promise<{ items, nextOffset }>`. To move to a real paginated API (or a route handler), only `createProductSource` changes. The hook and components stay as they are.
- **Filters live in the URL.** Links are shareable, and the URL is written with `window.history.replaceState`. Next syncs native history calls into `useSearchParams`, so a filter change costs no server round trip and doesn't add a back-button entry.
- **Page 1 comes from the server data, and later pages from the seam** (with a 600ms simulated delay). This avoids a skeleton flash on every filter change, and mirrors how a real API would work: the server renders page 1 and the client fetches the rest.
- **Infinite-scroll guards:**
  - The results are keyed on the filters, so a filter change remounts them and resets pagination.
  - An `active` ref drops any response that arrives after unmount, so there are no stale pages from the previous filter.
  - An `inFlight` ref blocks concurrent loads.
  - `mergeUniqueById` dedupes items.
  - The sentinel's IntersectionObserver is recreated after each load, so a still-visible sentinel (a short page on a tall screen) keeps loading without a scroll.
  - A **Load more** button is the keyboard fallback, and a failed load shows an inline **Retry**.

## Rich content

Slots are configured in [`lib/rich-content.config.ts`](lib/rich-content.config.ts):

```ts
{ id: "holiday-promo", type: "promoBanner", afterRow: 2, props: { title, description, cta } }
```

**To move the banner**, change `afterRow`. It counts product rows at every breakpoint. No grid code changes.

**How placement works.** Each slot is a full-width grid item (`col-span-full`) on an explicit grid row, and CSS grid auto-places the products around it. The same products fill a different number of rows at 2, 3 and 4 columns, so `resolveRichSlots` works out a placement **for each breakpoint**, using the column counts in `GRID_COLUMNS`, which mirror the grid's classes. The grid applies it with fixed Tailwind classes that read CSS variables (`md:[grid-row:var(--slot-row-md)]`), with the values passed through inline `style`. Nothing is measured in JS, and no class names are built at runtime.

At each breakpoint:
- A slot shows on row `afterRow + 1` once enough products are loaded to fill the rows above it. So it never sits after empty rows, or appears early and then jumps during infinite scroll. While more products are still loading it stays hidden at that breakpoint.
- If the list is complete but too short (for example a filtered category), the slot goes after the last product.
- Slots are offset by any slots above them, so two slots never overlap.

**To add a new type:**
1. Add its props to `RichSlotPropsMap` in `lib/rich-slots.ts`.
2. Write the component in `components/rich/`.
3. Register it in `components/rich/registry.tsx`. The registry is typed against the props map, so a missing or mistyped registration is a compile error.
4. Use it in the config.

`ProductGrid` and `resolveRichSlots` don't change. A second type, `sectionHeader`, is already built (`components/rich/section-header.tsx`) and commented out in those places, ready to enable as a demonstration.

## Tradeoffs and known limitations

- **Paging on the client only works because the catalog is tiny.** All 20 products ship to the browser in the server payload. A real catalog needs server-side pagination behind the same seam, plus a total count from the API ("Showing X of Y" currently counts the local list).
- **The skeleton shows on first load.** `ProductListing` reads `useSearchParams`, and Cache Components prerenders the rest of the route. So the initial HTML contains the skeleton, and the products render on the client. Reading the `searchParams` prop on the server would put products in the HTML, at the cost of rendering the route dynamically on every request.
- **Data can be up to an hour old** (`cacheLife('hours')`).
- **Infinite scroll is simulated**, with a fake delay and an optional fake failure rate. `SIMULATED_FAIL_RATE` in `components/product-listing.tsx` is 0. Set it to around 0.3 to demo Retry. With a category filter applied (4–6 items), everything fits on one page.
- **Rich slot limitations:**
  - `GRID_COLUMNS` has to be kept in sync with the grid's Tailwind column classes by hand.
  - In the DOM, slots come after all products, so screen-reader and tab order differ from the visual order.
  - Slots show for every filter (the electronics promo also appears on the electronics page).
- **Add to Cart is a no-op.** No cart was in scope.
- **Malformed products are dropped silently** by `parseProducts`, not reported.
- **Testing is unit tests only**, for pure logic (44 tests). There are no component or end-to-end tests. The UI was verified manually in the browser.
- An unknown `?category=` shows the empty state, but the select displays its raw value.

## What I'd do with more time

- Move pagination to the server (a route handler or the real API) behind `fetchProductPage`, and return a total count.
- Add per-slot conditions (e.g. `showWhen: { category }`) and put rich slots in their correct DOM position for accessibility.
- Write component tests for `ProductListing` and the hook, plus a Playwright smoke test (filter, scroll to the end, banner placement).
- Add sorting and multi-select filters, and a real cart.
- Add proper focus management after loading more products.
