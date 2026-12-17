type Paged<T> = { items: T[] | null; total: number };

/** Loads every page of a paged list (stops at the reported total). */
export const fetchAllPages = async <T>(
  loadPage: (page: number, pageSize: number) => Promise<Paged<T>>,
  pageSize = 100,
): Promise<T[]> => {
  const all: T[] = [];
  for (let page = 1; ; page += 1) {
    const res = await loadPage(page, pageSize);
    const items = res.items ?? [];
    all.push(...items);
    if (items.length < pageSize || all.length >= res.total) return all;
  }
};
