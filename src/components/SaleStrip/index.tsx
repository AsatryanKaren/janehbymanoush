import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRightOutlined } from "@ant-design/icons";
import { useSales } from "src/app/providers/SalesProvider";
import { ROUTES } from "src/consts/routes";
import { SALE_DISCOUNT_TYPES } from "src/types/sale";
import { formatPrice } from "src/utils/formatPrice";
import { formatShortDate } from "src/utils/formatShortDate";
import { getSaleName } from "src/utils/sale";
import styles from "./styles.module.css";

/** Thin bar above the header while a sale is running; links to the Sale page. */
const SaleStrip: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { activeSales, hasActiveSale } = useSales();
  const sale = activeSales.find((s) => s.appliesToAll || s.productIds.length > 0);
  if (!hasActiveSale || !sale) return null;
  const discount =
    sale.discountType === SALE_DISCOUNT_TYPES.Percent
      ? `−${sale.discountValue}%`
      : `−${formatPrice(sale.discountValue, "AMD")}`;
  const label =
    activeSales.length === 1 ? getSaleName(sale, i18n.language) : t("sale.title");

  return (
    <Link to={ROUTES.SALE} className={styles.strip}>
      <span className={styles.text}>
        <strong>{label}</strong>
        {activeSales.length === 1 && (
          <>
            <span className={styles.dot}>·</span>
            {discount}
            <span className={styles.dot}>·</span>
            {t("sale.until", { date: formatShortDate(sale.endsAt) })}
          </>
        )}
      </span>
      <span className={styles.cta}>
        {t("sale.shopNow")} <ArrowRightOutlined />
      </span>
    </Link>
  );
};

export default SaleStrip;
