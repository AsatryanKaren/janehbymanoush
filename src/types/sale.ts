export const SALE_DISCOUNT_TYPES = {
  Percent: "percent",
  Amount: "amount",
} as const;

export type SaleDiscountType =
  (typeof SALE_DISCOUNT_TYPES)[keyof typeof SALE_DISCOUNT_TYPES];

/** GET /v1/sales/active and /v1/admin/sales items */
export type Sale = {
  id: string;
  nameEn: string;
  nameHy?: string | null;
  nameRu?: string | null;
  discountType: SaleDiscountType;
  /** Percent (1–90) or amount in AMD, depending on discountType */
  discountValue: number;
  /** ISO date-time (UTC) */
  startsAt: string;
  /** ISO date-time (UTC) */
  endsAt: string;
  /** Covers every product, including ones added later; productIds is then empty */
  appliesToAll: boolean;
  productIds: string[];
  createdAt: string;
};

export type SalesResponse = {
  items: Sale[];
};

/** POST/PUT /v1/admin/sales body */
export type SaveSaleRequest = {
  nameEn: string;
  nameHy?: string | null;
  nameRu?: string | null;
  discountType: SaleDiscountType;
  discountValue: number;
  startsAt: string;
  endsAt: string;
  appliesToAll: boolean;
  productIds: string[];
};

export type SaleStatus = "active" | "scheduled" | "ended";

export type ProductSaleInfo = {
  sale: Sale;
  originalPrice: number;
  salePrice: number;
  percentOff: number;
};
