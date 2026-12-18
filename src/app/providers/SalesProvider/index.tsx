import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { salesApi } from "src/api/sales";
import type { Sale } from "src/types/sale";
import { getProductSaleInfo, isSaleActive } from "src/utils/sale";
import { MAX_TIMER_MS, SALE_END_GRACE_MS, SALES_REFRESH_MS } from "./consts";
import type { SalesContextValue, SalesProviderProps } from "./types";

const SalesContext = createContext<SalesContextValue | null>(null);

const SalesProvider: React.FC<SalesProviderProps> = ({ children }) => {
  const [loadedSales, setLoadedSales] = useState<Sale[]>([]);
  const [now, setNow] = useState(() => new Date());

  const refresh = useCallback(() => {
    setNow(new Date());
    void salesApi
      .getActive()
      .then((res) => setLoadedSales(res.items ?? []))
      .catch(() => setLoadedSales([]));
  }, []);

  useEffect(() => {
    refresh();
    // Reload now and then so new sales show up without a page reload,
    // and when the visitor comes back to the tab.
    const timer = window.setInterval(refresh, SALES_REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  // Drop a sale the moment it ends, so the shop never shows a price that is no longer valid.
  useEffect(() => {
    const nextEnd = Math.min(
      ...loadedSales.map((s) => new Date(s.endsAt).getTime()).filter((t) => t > Date.now()),
    );
    if (!Number.isFinite(nextEnd)) return;
    const delay = nextEnd - Date.now() + SALE_END_GRACE_MS;
    if (delay > MAX_TIMER_MS) return;
    const timer = window.setTimeout(refresh, delay);
    return () => window.clearTimeout(timer);
  }, [loadedSales, refresh]);

  const value = useMemo<SalesContextValue>(() => {
    const activeSales = loadedSales.filter((s) => isSaleActive(s, now));
    return {
      activeSales,
      hasActiveSale: activeSales.some((s) => s.appliesToAll || s.productIds.length > 0),
      saleCoversAll: activeSales.some((s) => s.appliesToAll),
      saleProductIds: new Set(activeSales.flatMap((s) => s.productIds)),
      getProductSale: (productId, price) => getProductSaleInfo(activeSales, productId, price),
      refresh,
    };
  }, [loadedSales, now, refresh]);

  return <SalesContext.Provider value={value}>{children}</SalesContext.Provider>;
};

export const useSales = (): SalesContextValue => {
  const ctx = useContext(SalesContext);
  if (!ctx) throw new Error("useSales must be used within SalesProvider");
  return ctx;
};

export default SalesProvider;
