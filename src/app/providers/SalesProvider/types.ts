import type { ProductSaleInfo, Sale } from "src/types/sale";

export type SalesContextValue = {
  /** Sales running right now */
  activeSales: Sale[];
  hasActiveSale: boolean;
  /** A running sale covers every product */
  saleCoversAll: boolean;
  saleProductIds: Set<string>;
  getProductSale: (productId: string, price: number | undefined) => ProductSaleInfo | null;
  /** Reload the running sales from the server now */
  refresh: () => void;
};

export type SalesProviderProps = {
  children: React.ReactNode;
};
