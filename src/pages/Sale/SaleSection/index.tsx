import { useEffect, useState } from "react";
import { Button, Spin } from "antd";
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

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    productsApi
      .getAll({ SaleId: sale.id, Page: String(page), PageSize: String(SALE_SECTION_PAGE_SIZE) })
      .then((res) => {
        if (cancelled) return;
        const items = res.items ?? [];
        setProducts((prev) => (page === 1 ? items : [...prev, ...items]));
        setTotal(res.total ?? 0);
      })
      .catch(() => {
        if (!cancelled && page === 1) setProducts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sale.id, page]);

  if (!loading && products.length === 0) return null;

  return (
    <section className={styles.section}>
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
        <CardGrid>
          {products.map((p) => (
            <ProductCard key={p.id} product={p} catalogReturnLocation={ROUTES.SALE} />
          ))}
        </CardGrid>
      )}
      {loading ? (
        <div className={styles.loading}>
          <Spin />
        </div>
      ) : (
        products.length < total && (
          <div className={styles.more}>
            <Button onClick={() => setPage((p) => p + 1)}>{t("sale.showMore")}</Button>
          </div>
        )
      )}
    </section>
  );
};

export default SaleSection;
