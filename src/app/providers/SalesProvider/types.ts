import type { ProductSaleInfo, Sale } from "src/types/sale";

export type SalesContextValue = {
  /** Sales running right now */
  activeSales: Sale[];
  hasActiveSale: boolean;
  /** A running sale covers every product */
  saleCoversAll: boolean;
  saleProductIds: Set<string>;
  getProductSale: (productId: string, price: number | undefined) => ProductSaleInfo | null;
};

export type SalesProviderProps = {
  children: React.ReactNode;
};
