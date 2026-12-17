import type { WishlistItem } from "src/types/wishlist";
import { WISHLIST_STORAGE_KEY } from "src/types/wishlist";

const isWishlistItem = (x: unknown): x is WishlistItem =>
  Boolean(
    x &&
    typeof x === "object" &&
    typeof (x as WishlistItem).id === "string" &&
    typeof (x as WishlistItem).price === "number",
  );

export const loadWishlist = (): WishlistItem[] => {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isWishlistItem);
  } catch {
    return [];
  }
};

export const saveWishlist = (items: WishlistItem[]): void => {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
};
