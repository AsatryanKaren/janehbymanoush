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

/** Sale price rounded to whole drams, never below 0. */
export const computeSalePrice = (
  price: number,
  discountType: Sale["discountType"],
  discountValue: number,
): number => {
  const raw =
    discountType === SALE_DISCOUNT_TYPES.Percent
      ? price * (1 - discountValue / 100)
      : price - discountValue;
  return Math.max(0, Math.round(raw));
};

export const getProductSaleInfo = (
  sales: Sale[],
  productId: string,
  price: number | undefined,
): ProductSaleInfo | null => {
  if (price == null || price <= 0) return null;
  const sale = sales.find((s) => s.productIds.includes(productId));
  if (!sale) return null;
  const salePrice = computeSalePrice(price, sale.discountType, sale.discountValue);
  if (salePrice >= price) return null;
  return {
    sale,
    originalPrice: price,
    salePrice,
    percentOff: Math.round(((price - salePrice) / price) * 100),
  };
};

export const getSaleName = (sale: Sale, language: string): string => {
  if (language === "hy" && sale.nameHy) return sale.nameHy;
  if (language === "ru" && sale.nameRu) return sale.nameRu;
  return sale.nameEn || sale.nameHy || sale.nameRu;
};

const rangesOverlap = (a: Sale | SaleInputLike, b: Sale | SaleInputLike): boolean =>
  new Date(a.startsAt).getTime() <= new Date(b.endsAt).getTime() &&
  new Date(b.startsAt).getTime() <= new Date(a.endsAt).getTime();

type SaleInputLike = Pick<Sale, "startsAt" | "endsAt" | "productIds">;

/** Product ids that are already in another sale whose dates overlap this one. */
export const findSaleConflicts = (
  draft: SaleInputLike,
  others: Sale[],
): { productId: string; sale: Sale }[] =>
  others.flatMap((other) =>
    rangesOverlap(draft, other)
      ? draft.productIds
          .filter((id) => other.productIds.includes(id))
          .map((productId) => ({ productId, sale: other }))
      : [],
  );
