import { Tag } from "antd";
import { Link } from "react-router-dom";
import { useAdminTranslation } from "src/pages/Admin/useAdminTranslation";
import { buildAdminSaleEditPath } from "src/consts/routes";
import { formatPrice } from "src/utils/formatPrice";
import { getProductSaleInfo, getSaleStatus, saleIncludes } from "src/utils/sale";
import { formatSaleDate } from "../consts";
import type { ProductSalePriceProps } from "./types";
import styles from "./styles.module.css";

/** Admin: a product's price with its running sale (sale price) and the next scheduled sale. */
const ProductSalePrice: React.FC<ProductSalePriceProps> = ({
  productId,
  price,
  sales,
  variant = "table",
}) => {
  const { t, language } = useAdminTranslation();
  const running = sales.filter((s) => getSaleStatus(s) === "active");
  const current = getProductSaleInfo(running, productId, price);
  const next = sales
    .filter((s) => getSaleStatus(s) === "scheduled" && saleIncludes(s, productId))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];

  return (
    <div className={styles.root}>
      {current ? (
        <div className={styles.prices}>
          <span className={styles.salePrice}>{formatPrice(current.salePrice, "AMD", language)}</span>
          <s className={styles.oldPrice}>{formatPrice(price, "AMD", language)}</s>
        </div>
      ) : (
        <div className={styles.prices}>{formatPrice(price, "AMD", language)}</div>
      )}
      {current && (
        <Link to={buildAdminSaleEditPath(current.sale.id)} className={styles.tagLink}>
          <Tag color="volcano" className={styles.tag}>
            −{current.percentOff}% · {current.sale.nameEn}
            {variant === "details" &&
              ` · ${t("admin.sales.until", { date: formatSaleDate(current.sale.endsAt) })}`}
          </Tag>
        </Link>
      )}
      {next && (
        <Link to={buildAdminSaleEditPath(next.id)} className={styles.tagLink}>
          <Tag className={styles.tag}>
            {t("admin.sales.from", { date: formatSaleDate(next.startsAt) })} · {next.nameEn}
          </Tag>
        </Link>
      )}
    </div>
  );
};

export default ProductSalePrice;
