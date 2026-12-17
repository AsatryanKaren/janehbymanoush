import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { WishlistItem } from "src/types/wishlist";
import type { WishlistContextValue, WishlistProviderProps } from "./types";
import { loadWishlist, saveWishlist } from "./utils";

const WishlistContext = createContext<WishlistContextValue | null>(null);

const WishlistProvider: React.FC<WishlistProviderProps> = ({ children }) => {
  const [items, setItems] = useState<WishlistItem[]>(loadWishlist);
  const [openSidebar, setOpenSidebar] = useState(false);

  useEffect(() => {
    saveWishlist(items);
  }, [items]);

  const isInWishlist = useCallback(
    (productId: string) => items.some((i) => i.id === productId),
    [items],
  );

  const addItem = useCallback((item: WishlistItem) => {
    setItems((prev) => (prev.some((i) => i.id === item.id) ? prev : [...prev, item]));
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== productId));
  }, []);

  const toggleItem = useCallback((item: WishlistItem) => {
    setItems((prev) =>
      prev.some((i) => i.id === item.id)
        ? prev.filter((i) => i.id !== item.id)
        : [...prev, item],
    );
  }, []);

  const value: WishlistContextValue = {
    items,
    totalCount: items.length,
    isInWishlist,
    addItem,
    removeItem,
    toggleItem,
    openSidebar,
    setOpenSidebar,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = (): WishlistContextValue => {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return ctx;
};

export default WishlistProvider;
