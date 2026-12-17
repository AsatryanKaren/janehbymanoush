import type { Dayjs } from "dayjs";
import type { SaleDiscountType } from "src/types/sale";

export type SaleFormValues = {
  nameEn: string;
  nameHy: string;
  nameRu: string;
  discountType: SaleDiscountType;
  discountValue: number;
  dates: [Dayjs, Dayjs];
};
