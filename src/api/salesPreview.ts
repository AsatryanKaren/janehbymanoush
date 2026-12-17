/**
 * PREVIEW ONLY. Sales are kept in this browser's localStorage so the owner can try
 * the admin page and the shop look before the back end exists. Replace these
 * functions with real `http` calls (same shapes) when the API is ready.
 */
import type { Sale, SaleInput } from "src/types/sale";
import {
  SALES_PREVIEW_CHANGED_EVENT,
  SALES_PREVIEW_STORAGE_KEY,
} from "src/types/sale";
import { isSaleActive } from "src/utils/sale";
import { productsApi } from "src/api/products";

const DEMO_SALE_DAYS_BEFORE = 1;
const DEMO_SALE_DAYS_AFTER = 19;
const DEMO_SALE_PRODUCT_COUNT = 3;
const DAY_MS = 86_400_000;

const read = (): Sale[] => {
  try {
    const raw = localStorage.getItem(SALES_PREVIEW_STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Sale[]) : [];
  } catch {
    return [];
  }
};

const write = (sales: Sale[]): void => {
  localStorage.setItem(SALES_PREVIEW_STORAGE_KEY, JSON.stringify(sales));
  window.dispatchEvent(new Event(SALES_PREVIEW_CHANGED_EVENT));
};

const newId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const adminSalesApi = {
  getAll: async (): Promise<Sale[]> =>
    read().sort((a, b) => b.startsAt.localeCompare(a.startsAt)),

  getById: async (id: string): Promise<Sale | null> =>
    read().find((s) => s.id === id) ?? null,

  create: async (input: SaleInput): Promise<Sale> => {
    const sale: Sale = { ...input, id: newId(), createdAt: new Date().toISOString() };
    write([...read(), sale]);
    return sale;
  },

  update: async (id: string, input: SaleInput): Promise<void> => {
    write(read().map((s) => (s.id === id ? { ...s, ...input } : s)));
  },

  endNow: async (id: string): Promise<void> => {
    const now = new Date().toISOString();
    write(read().map((s) => (s.id === id ? { ...s, endsAt: now } : s)));
  },

  delete: async (id: string): Promise<void> => {
    write(read().filter((s) => s.id !== id));
  },
};

/**
 * Preview: the first time a browser opens the site, add one demo sale so the
 * look can be checked without creating one. Deleting it in admin keeps it gone.
 */
const ensureDemoSale = async (): Promise<void> => {
  if (localStorage.getItem(SALES_PREVIEW_STORAGE_KEY) !== null) return;
  const res = await productsApi.getAll({ PageSize: "6" });
  const ids = (res.items ?? []).slice(0, DEMO_SALE_PRODUCT_COUNT).map((p) => p.id);
  if (localStorage.getItem(SALES_PREVIEW_STORAGE_KEY) !== null || ids.length === 0) return;
  const now = Date.now();
  write([
    {
      id: "demo-sale",
      nameEn: "New Year Sale",
      nameHy: "Ամանորյա զեղչեր",
      nameRu: "Новогодняя распродажа",
      discountType: "percent",
      discountValue: 20,
      startsAt: new Date(now - DEMO_SALE_DAYS_BEFORE * DAY_MS).toISOString(),
      endsAt: new Date(now + DEMO_SALE_DAYS_AFTER * DAY_MS).toISOString(),
      productIds: ids,
      createdAt: new Date(now).toISOString(),
    },
  ]);
};

export const salesApi = {
  /** Public: sales running right now. */
  getActive: async (): Promise<Sale[]> => {
    await ensureDemoSale().catch(() => undefined);
    return read().filter((s) => isSaleActive(s));
  },
};
