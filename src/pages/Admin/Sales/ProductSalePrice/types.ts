import type { Sale } from "src/types/sale";

export type ProductSalePriceProps = {
  productId: string;
  price: number;
  sales: Sale[];
  /** "table": compact; "details": adds the sale period */
  variant?: "table" | "details";
};
