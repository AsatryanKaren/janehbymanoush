import { useEffect, useRef, useState } from "react";
import { Pagination, Spin } from "antd";
import { useTranslation } from "react-i18next";
import ProductCard from "src/components/ProductCard";
import CardGrid from "src/components/CardGrid";
import { productsApi } from "src/api/products";
import { ROUTES } from "src/consts/routes";
import type { Product } from "src/types/product";
import { formatShortDate } from "src/utils/formatShortDate";
import { getSaleDiscountLabel, getSaleName } from "src/utils/sale";
import { SALE_SECTION_PAGE_SIZE } from "../consts";
import type { SaleSectionProps } from "./types";
import styles from "./styles.module.css";

/** One running sale on the Sale page: its name, discount and end date on the left, then its products. */
const SaleSection: React.FC<SaleSectionProps> = ({ sale }) => {
  const { t, i18n } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    productsApi
      .getAll({ SaleId: sale.id, Page: String(page), PageSize: String(SALE_SECTION_PAGE_SIZE) })
      .then((res) => {
        if (cancelled) return;
        const items = res.items ?? [];
        setProducts(items);
        setTotal(res.total ?? 0);
      })
      .catch(() => {
        if (!cancelled) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sale.id, page]);

  const handlePageChange = (next: number) => {
    setPage(next);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!loading && products.length === 0 && page === 1) return null;

  return (
    <section ref={sectionRef} className={styles.section}>
      <header className={styles.head}>
        <h2 className={styles.name}>{getSaleName(sale, i18n.language)}</h2>
        <div className={styles.meta}>
          <span className={styles.badge}>{getSaleDiscountLabel(sale)}</span>
          <span>{t("sale.until", { date: formatShortDate(sale.endsAt) })}</span>
          {total > 0 && (
            <>
              <span className={styles.dot}>·</span>
              <span>{t("sale.itemsCount", { count: total })}</span>
            </>
          )}
        </div>
      </header>
      {products.length > 0 && (
        <div className={loading ? styles.gridLoading : undefined}>
          <CardGrid>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} catalogReturnLocation={ROUTES.SALE} />
            ))}
          </CardGrid>
        </div>
      )}
      {loading && products.length === 0 && (
        <div className={styles.loading}>
          <Spin />
        </div>
      )}
      {total > SALE_SECTION_PAGE_SIZE && (
        <div className={styles.pagination}>
          <Pagination
            current={page}
            pageSize={SALE_SECTION_PAGE_SIZE}
            total={total}
            showSizeChanger={false}
            onChange={handlePageChange}
          />
        </div>
      )}
    </section>
  );
};

export default SaleSection;
