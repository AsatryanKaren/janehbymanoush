import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { salesApi } from "src/api/sales";
import type { Sale } from "src/types/sale";
import { getProductSaleInfo, isSaleActive } from "src/utils/sale";
import { SALES_REFRESH_MS } from "./consts";
import type { SalesContextValue, SalesProviderProps } from "./types";

const SalesContext = createContext<SalesContextValue | null>(null);

const SalesProvider: React.FC<SalesProviderProps> = ({ children }) => {
  const [loadedSales, setLoadedSales] = useState<Sale[]>([]);
  const [now, setNow] = useState(() => new Date());

  const refresh = useCallback(() => {
    void salesApi
      .getActive()
      .then((res) => setLoadedSales(res.items ?? []))
      .catch(() => setLoadedSales([]));
  }, []);

  useEffect(() => {
    refresh();
    // Reload now and then so sales start and end on time without a page reload.
    const timer = window.setInterval(() => {
      setNow(new Date());
      refresh();
    }, SALES_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const value = useMemo<SalesContextValue>(() => {
    const activeSales = loadedSales.filter((s) => isSaleActive(s, now));
    return {
      activeSales,
      hasActiveSale: activeSales.some((s) => s.appliesToAll || s.productIds.length > 0),
      saleCoversAll: activeSales.some((s) => s.appliesToAll),
      saleProductIds: new Set(activeSales.flatMap((s) => s.productIds)),
      getProductSale: (productId, price) => getProductSaleInfo(activeSales, productId, price),
    };
  }, [loadedSales, now]);

  return <SalesContext.Provider value={value}>{children}</SalesContext.Provider>;
};

export const useSales = (): SalesContextValue => {
  const ctx = useContext(SalesContext);
  if (!ctx) throw new Error("useSales must be used within SalesProvider");
  return ctx;
};

export default SalesProvider;
