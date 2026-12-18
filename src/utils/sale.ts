import { formatPrice } from "src/utils/formatPrice";
import type { ProductSaleInfo, Sale, SaleStatus } from "src/types/sale";
import { SALE_DISCOUNT_TYPES } from "src/types/sale";

export const getSaleStatus = (sale: Sale, now = new Date()): SaleStatus => {
  const t = now.getTime();
  if (t < new Date(sale.startsAt).getTime()) return "scheduled";
  if (t > new Date(sale.endsAt).getTime()) return "ended";
  return "active";
};

export const isSaleActive = (sale: Sale, now = new Date()): boolean =>
  getSaleStatus(sale, now) === "active";

/**
 * Sale price rounded to whole drams. A discount that would make the product free
 * does not apply (regular price), the same rule as the server.
 */
export const computeSalePrice = (
  price: number,
  discountType: Sale["discountType"],
  discountValue: number,
): number => {
  const raw =
    discountType === SALE_DISCOUNT_TYPES.Percent
      ? price * (1 - discountValue / 100)
      : price - discountValue;
  const rounded = Math.round(raw);
  return rounded > 0 ? rounded : price;
};

export const saleIncludes = (sale: Sale, productId: string): boolean =>
  sale.appliesToAll || sale.productIds.includes(productId);

/** Lowest price among the given running sales (same rule as the server). */
export const getProductSaleInfo = (
  sales: Sale[],
  productId: string,
  price: number | undefined,
): ProductSaleInfo | null => {
  if (price == null || price <= 0) return null;
  let best: ProductSaleInfo | null = null;
  for (const sale of sales) {
    if (!saleIncludes(sale, productId)) continue;
    const salePrice = computeSalePrice(price, sale.discountType, sale.discountValue);
    if (salePrice >= price || (best && salePrice >= best.salePrice)) continue;
    best = {
      sale,
      originalPrice: price,
      salePrice,
      percentOff: Math.round(((price - salePrice) / price) * 100),
    };
  }
  return best;
};

export const getSaleName = (sale: Sale, language: string): string => {
  if (language === "hy" && sale.nameHy) return sale.nameHy;
  if (language === "ru" && sale.nameRu) return sale.nameRu;
  return sale.nameEn || sale.nameHy || sale.nameRu || "";
};

type SaleInputLike = Pick<Sale, "startsAt" | "endsAt" | "productIds" | "appliesToAll">;

/** Overlap from `now` on only: time already past can't change a price (same rule as the server). */
const rangesOverlap = (a: SaleInputLike, b: SaleInputLike, now: number): boolean =>
  Math.max(new Date(a.startsAt).getTime(), new Date(b.startsAt).getTime(), now) <=
  Math.min(new Date(a.endsAt).getTime(), new Date(b.endsAt).getTime());

/**
 * One discount per product at a time (same rule as the server): another sale with overlapping
 * dates conflicts when either covers all products (productId null) or they share products.
 */
export const findSaleConflicts = (
  draft: SaleInputLike,
  others: Sale[],
  now: number = Date.now(),
): { productId: string | null; sale: Sale }[] =>
  others.flatMap((other): { productId: string | null; sale: Sale }[] => {
    if (!rangesOverlap(draft, other, now)) return [];
    if (draft.appliesToAll || other.appliesToAll) return [{ productId: null, sale: other }];
    return draft.productIds
      .filter((id) => other.productIds.includes(id))
      .map((productId) => ({ productId, sale: other }));
  });

/** "−20%" or "−֏ 2,000" */
export const getSaleDiscountLabel = (sale: Sale): string =>
  sale.discountType === "percent"
    ? `−${sale.discountValue}%`
    : `−${formatPrice(sale.discountValue, "AMD")}`;
