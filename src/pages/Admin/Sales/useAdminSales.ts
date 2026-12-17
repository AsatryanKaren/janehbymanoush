import { useEffect, useState } from "react";
import { adminSalesApi } from "src/api/adminSales";
import type { Sale } from "src/types/sale";

/** All sales for admin screens that show a product's sale (empty while loading or on error). */
export const useAdminSales = (): Sale[] => {
  const [sales, setSales] = useState<Sale[]>([]);
  useEffect(() => {
    let cancelled = false;
    adminSalesApi
      .getAll()
      .then((res) => {
        if (!cancelled) setSales(res.items ?? []);
      })
      .catch(() => {
        if (!cancelled) setSales([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return sales;
};
