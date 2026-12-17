export const SALE_DISCOUNT_TYPES = {
  Percent: "percent",
  Amount: "amount",
} as const;

export type SaleDiscountType =
  (typeof SALE_DISCOUNT_TYPES)[keyof typeof SALE_DISCOUNT_TYPES];

export type Sale = {
  id: string;
  nameEn: string;
  nameHy: string;
  nameRu: string;
  discountType: SaleDiscountType;
  /** Percent (1–90) or amount in AMD, depending on discountType */
  discountValue: number;
  /** ISO date-time */
  startsAt: string;
  /** ISO date-time */
  endsAt: string;
  productIds: string[];
  createdAt: string;
};

export type SaleInput = Omit<Sale, "id" | "createdAt">;

export type SaleStatus = "active" | "scheduled" | "ended";

export type ProductSaleInfo = {
  sale: Sale;
  originalPrice: number;
  salePrice: number;
  percentOff: number;
};

/** Preview only: sales live in this browser until the back end exists. */
export const SALES_PREVIEW_STORAGE_KEY = "janeh_sales_preview";
export const SALES_PREVIEW_CHANGED_EVENT = "janeh-sales-preview-changed";
