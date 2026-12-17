import type { CartItem } from "src/types/cart";

/** Saved-for-later product (stored in localStorage, separate from the bag). */
export type WishlistItem = Omit<CartItem, "quantity" | "ringSize" | "ringSizeIsCustom">;

export const WISHLIST_STORAGE_KEY = "janeh_wishlist";
