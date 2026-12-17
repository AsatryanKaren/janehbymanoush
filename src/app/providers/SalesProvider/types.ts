import type { ProductSaleInfo, Sale } from "src/types/sale";

export type SalesContextValue = {
  /** Sales running right now */
  activeSales: Sale[];
  hasActiveSale: boolean;
  saleProductIds: Set<string>;
  getProductSale: (productId: string, price: number | undefined) => ProductSaleInfo | null;
};

export type SalesProviderProps = {
  children: React.ReactNode;
};
