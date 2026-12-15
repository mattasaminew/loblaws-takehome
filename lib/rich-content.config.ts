import type { RichSlot } from "./rich-slots";

/**
 * Rich content inserted into the product grid.
 * `afterRow` counts product rows, so `afterRow: 2` means after the second row
 * at every breakpoint. Edit this file to move or add slots; the grid doesn't change.
 */
export const richSlots: RichSlot[] = [
  {
    id: "holiday-promo",
    type: "promoBanner",
    afterRow: 2,
    props: {
      title: "Holiday deals on electronics",
      description: "Drives, monitors and more, picked for the season.",
      cta: { label: "Shop electronics", href: "/?category=electronics" },
    },
  },
  // {
  //   id: "more-to-explore",
  //   type: "sectionHeader",
  //   afterRow: 4,
  //   props: {
  //     title: "More to explore",
  //     subtitle: "Customer favourites from across the catalog.",
  //   },
  // },
];
