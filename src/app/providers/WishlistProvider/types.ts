import type { WishlistItem } from "src/types/wishlist";

export type WishlistContextValue = {
  items: WishlistItem[];
  totalCount: number;
  isInWishlist: (productId: string) => boolean;
  addItem: (item: WishlistItem) => void;
  removeItem: (productId: string) => void;
  /** Adds when missing, removes when present. */
  toggleItem: (item: WishlistItem) => void;
  openSidebar: boolean;
  setOpenSidebar: (open: boolean) => void;
};

export type WishlistProviderProps = {
  children: React.ReactNode;
};
