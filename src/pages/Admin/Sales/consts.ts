import type { SaleStatus } from "src/types/sale";

export const SALE_STATUS_COLORS: Record<SaleStatus, string> = {
  active: "green",
  scheduled: "blue",
  ended: "default",
};

export const SALE_PERCENT_MAX = 90;

export const formatSaleDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** The admin products API pages; the sale picker loads all pages of this size. */
export const ADMIN_PRODUCTS_FETCH_PAGE_SIZE = 100;
