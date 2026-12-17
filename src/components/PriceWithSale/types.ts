import type { ProductSaleInfo } from "src/types/sale";

export type PriceWithSaleProps = {
  price: number;
  sale: ProductSaleInfo | null;
  /** card: catalog cards; page: product page */
  size?: "card" | "page";
  /** Extra class for the current price (keeps each place's own price style) */
  priceClassName?: string;
};
