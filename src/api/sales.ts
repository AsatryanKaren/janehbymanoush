import { http } from "src/api/http";
import type { SalesResponse } from "src/types/sale";

export const salesApi = {
  /** Sales running now (public). */
  getActive: (): Promise<SalesResponse> => http<SalesResponse>("/v1/sales/active"),
};
