import type { ComponentType } from "react";
import { PromoBanner } from "@/components/rich/promo-banner";
import { SectionHeader } from "@/components/rich/section-header";
import type { RichSlotOf, RichSlotPropsMap, RichSlotType } from "@/lib/rich-slots";

/**
 * Maps each rich content type to its component. Typed against
 * `RichSlotPropsMap`, so adding a type without registering it, or
 * registering a component with the wrong props, is a compile error.
 */
const richComponents: { [K in RichSlotType]: ComponentType<RichSlotPropsMap[K]> } = {
  promoBanner: PromoBanner,
  // sectionHeader: SectionHeader,
};

export function RichSlotRenderer<K extends RichSlotType>({ slot }: { slot: RichSlotOf<K> }) {
  const Component: ComponentType<RichSlotPropsMap[K]> = richComponents[slot.type];
  return <Component {...slot.props} />;
}
