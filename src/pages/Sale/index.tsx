import { useEffect, useState } from "react";
import { Pagination, Spin, Typography } from "antd";
import { useTranslation } from "react-i18next";
import ProductCard from "src/components/ProductCard";
import CardGrid from "src/components/CardGrid";
import CatalogEmptyState from "src/components/CatalogEmptyState";
import { productsApi } from "src/api/products";
import { useSales } from "src/app/providers/SalesProvider";
import { ROUTES } from "src/consts/routes";
import type { Product } from "src/types/product";
import { getSaleName } from "src/utils/sale";
import { formatShortDate } from "src/utils/formatShortDate";
import { SALE_PAGE_SIZE } from "./consts";
import styles from "./styles.module.css";

const { Title } = Typography;

/** Products in a running sale (the server filters and pages them). */
const SalePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { activeSales } = useSales();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const salesKey = activeSales.map((s) => s.id).join(",");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    productsApi
      .getAll({ OnSale: "true", Page: String(page), PageSize: String(SALE_PAGE_SIZE) })
      .then((res) => {
        if (cancelled) return;
        setProducts(res.items ?? []);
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
  }, [page, salesKey]);

  const singleSale = activeSales.length === 1 ? activeSales[0] : null;
  const title = singleSale ? getSaleName(singleSale, i18n.language) : t("sale.title");

  const handlePageChange = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <span className={styles.kicker}>{t("sale.kicker")}</span>
        <Title level={1} className={styles.title}>
          {title}
        </Title>
        {singleSale && (
          <span className={styles.until}>
            {t("sale.until", { date: formatShortDate(singleSale.endsAt) })}
          </span>
        )}
      </div>
      {loading ? (
        <div className={styles.loading}>
          <Spin />
        </div>
      ) : products.length === 0 ? (
        <CatalogEmptyState />
      ) : (
        <>
          <CardGrid>
            {products.map((p) => (
              <ProductCard key={p.id} product={p} catalogReturnLocation={ROUTES.SALE} />
            ))}
          </CardGrid>
          {total > SALE_PAGE_SIZE && (
            <div className={styles.pagination}>
              <Pagination
                current={page}
                pageSize={SALE_PAGE_SIZE}
                total={total}
                showSizeChanger={false}
                onChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SalePage;
