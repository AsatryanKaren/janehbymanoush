import { http } from "src/api/http";
import type { Sale, SaveSaleRequest, SalesResponse } from "src/types/sale";

const ADMIN_SALES_PATH = "/v1/admin/sales";

export const adminSalesApi = {
  getAll: (): Promise<SalesResponse> => http<SalesResponse>(ADMIN_SALES_PATH),

  getById: (id: string): Promise<Sale> => http<Sale>(`${ADMIN_SALES_PATH}/${id}`),

  create: (body: SaveSaleRequest): Promise<Sale> =>
    http<Sale>(ADMIN_SALES_PATH, { method: "POST", body }),

  update: (id: string, body: SaveSaleRequest): Promise<Sale> =>
    http<Sale>(`${ADMIN_SALES_PATH}/${id}`, { method: "PUT", body }),

  endNow: (id: string): Promise<Sale> =>
    http<Sale>(`${ADMIN_SALES_PATH}/${id}/end`, { method: "POST" }),

  delete: (id: string): Promise<void> =>
    http<void>(`${ADMIN_SALES_PATH}/${id}`, { method: "DELETE" }),
};
