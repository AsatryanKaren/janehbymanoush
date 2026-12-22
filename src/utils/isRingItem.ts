import type { CartItem } from "src/types/cart";

/** categoryName value for rings from API (Armenian: Մատանի). */
const RING_CATEGORY_NAME = "Մատանի";

/** `ring` / `rings` as a whole token in a lowercased slug or label (spaces, `-`, `_`). */
const hasRingToken = (lower: string): boolean =>
  /(^|[\s_-])rings?($|[\s_-])/.test(lower);

/**
 * Midi (phalanx) rings have an open band and are sold without a size.
 * Matches "Midi ring" / "midi-rings", "Ֆալանգ", "Фаланговое кольцо".
 */
const MIDI_RING_PATTERN = /(^|[\s_-])midi[\s_-]*rings?($|[\s_-])|ֆալանգ|фаланг/;

const isMidiRingLabel = (label: string | null | undefined): boolean =>
  MIDI_RING_PATTERN.test((label ?? "").trim().toLowerCase());

/**
 * Returns true if categoryName indicates a sized ring (midi rings excluded).
 */
export const isRingCategoryName = (
  categoryName: string | null | undefined,
): boolean => {
  const name = (categoryName ?? "").trim();
  if (name === "" || isMidiRingLabel(name)) return false;
  if (name === RING_CATEGORY_NAME || name === "մատանի") return true;
  return hasRingToken(name.toLowerCase());
};

type CategoryFieldsForRing = {
  category?: string | null;
  categoryName?: string | null;
  categoryNameHy?: string | null;
  categoryNameEn?: string | null;
  categoryNameRu?: string | null;
};

/**
 * Product / list item: sized ring, from the category slug or any localized label.
 * One midi label is enough to exclude it, whatever the other labels say.
 */
export const isRingCategoryFromProduct = (
  product: CategoryFieldsForRing,
): boolean => {
  const labels = [
    product.category,
    product.categoryName,
    product.categoryNameHy,
    product.categoryNameEn,
    product.categoryNameRu,
  ];
  if (labels.some(isMidiRingLabel)) return false;
  if (isRingCategoryName(product.categoryName)) return true;
  if (isRingCategoryName(product.categoryNameHy)) return true;
  if (isRingCategoryName(product.categoryNameEn)) return true;
  if (isRingCategoryName(product.categoryNameRu)) return true;
  const cat = (product.category ?? "").trim().toLowerCase();
  return (
    cat === "ring" ||
    cat === "rings" ||
    cat === "մատանի" ||
    cat === RING_CATEGORY_NAME.toLowerCase() ||
    hasRingToken(cat)
  );
};

/**
 * Returns true if the cart item is a sized ring. Checks both categoryName and category
 * (API may send either, e.g. categoryName "Մատանի" or category "rings").
 */
export const isRingItem = (item: CartItem): boolean =>
  isRingCategoryFromProduct(item);

