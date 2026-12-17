import { useEffect, useState } from "react";
import { Spin, Typography } from "antd";
import { useTranslation } from "react-i18next";
import ProductCard from "src/components/ProductCard";
import CardGrid from "src/components/CardGrid";
import CatalogEmptyState from "src/components/CatalogEmptyState";
import { productsApi } from "src/api/products";
import { useSales } from "src/app/providers/SalesProvider";
import { ROUTES } from "src/consts/routes";
import type { Product } from "src/types/product";
import { getSaleName } from "src/utils/sale";
import { fetchAllPages } from "src/utils/fetchAllPages";
import { formatShortDate } from "src/utils/formatShortDate";
import styles from "./styles.module.css";

const { Title } = Typography;

/** All products that are in a running sale. */
const SalePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { activeSales, saleProductIds } = useSales();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchAllPages((page, pageSize) =>
      productsApi.getAll({ Page: String(page), PageSize: String(pageSize) }),
    )
      .then((items) => {
        if (!cancelled) setProducts(items);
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
  }, []);

  const saleProducts = products.filter((p) => saleProductIds.has(p.id));
  const singleSale = activeSales.length === 1 ? activeSales[0] : null;
  const title = singleSale ? getSaleName(singleSale, i18n.language) : t("sale.title");
  const lastEnd = activeSales.map((s) => s.endsAt).sort().pop();

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <span className={styles.kicker}>{t("sale.kicker")}</span>
        <Title level={1} className={styles.title}>
          {title}
        </Title>
        {singleSale && lastEnd && (
          <span className={styles.until}>
            {t("sale.until", { date: formatShortDate(lastEnd) })}
          </span>
        )}
      </div>
      {loading ? (
        <div className={styles.loading}>
          <Spin />
        </div>
      ) : saleProducts.length === 0 ? (
        <CatalogEmptyState />
      ) : (
        <CardGrid>
          {saleProducts.map((p) => (
            <ProductCard key={p.id} product={p} catalogReturnLocation={ROUTES.SALE} />
          ))}
        </CardGrid>
      )}
    </div>
  );
};

export default SalePage;
