import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { salesApi } from "src/api/salesPreview";
import type { Sale } from "src/types/sale";
import { SALES_PREVIEW_CHANGED_EVENT, SALES_PREVIEW_STORAGE_KEY } from "src/types/sale";
import { getProductSaleInfo } from "src/utils/sale";
import type { SalesContextValue, SalesProviderProps } from "./types";

/** Re-check which sales are running once a minute, so they start and end on time. */
const SALES_REFRESH_MS = 60_000;

const SalesContext = createContext<SalesContextValue | null>(null);

const SalesProvider: React.FC<SalesProviderProps> = ({ children }) => {
  const [activeSales, setActiveSales] = useState<Sale[]>([]);

  const refresh = useCallback(() => {
    void salesApi.getActive().then(setActiveSales).catch(() => setActiveSales([]));
  }, []);

  useEffect(() => {
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key === SALES_PREVIEW_STORAGE_KEY) refresh();
    };
    window.addEventListener(SALES_PREVIEW_CHANGED_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    const timer = window.setInterval(refresh, SALES_REFRESH_MS);
    return () => {
      window.removeEventListener(SALES_PREVIEW_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
      window.clearInterval(timer);
    };
  }, [refresh]);

  const value = useMemo<SalesContextValue>(
    () => ({
      activeSales,
      hasActiveSale: activeSales.some((s) => s.productIds.length > 0),
      saleProductIds: new Set(activeSales.flatMap((s) => s.productIds)),
      getProductSale: (productId, price) =>
        getProductSaleInfo(activeSales, productId, price),
    }),
    [activeSales],
  );

  return <SalesContext.Provider value={value}>{children}</SalesContext.Provider>;
};

export const useSales = (): SalesContextValue => {
  const ctx = useContext(SalesContext);
  if (!ctx) throw new Error("useSales must be used within SalesProvider");
  return ctx;
};

export default SalesProvider;
