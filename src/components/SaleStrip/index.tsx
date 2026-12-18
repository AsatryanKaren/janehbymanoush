import { Fragment } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRightOutlined } from "@ant-design/icons";
import { useSales } from "src/app/providers/SalesProvider";
import { ROUTES } from "src/consts/routes";
import { formatShortDate } from "src/utils/formatShortDate";
import { getSaleDiscountLabel, getSaleName } from "src/utils/sale";
import styles from "./styles.module.css";

/** Thin bar above the header while a sale is running; links to the Sale page. */
const SaleStrip: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { activeSales, hasActiveSale } = useSales();
  const sale = activeSales.find((s) => s.appliesToAll || s.productIds.length > 0);
  if (!hasActiveSale || !sale) return null;

  return (
    <Link to={ROUTES.SALE} className={styles.strip}>
      {activeSales.length === 1 ? (
        <span className={styles.text}>
          <strong>{getSaleName(sale, i18n.language)}</strong>
          <span className={styles.dot}>·</span>
          {getSaleDiscountLabel(sale)}
          <span className={styles.dot}>·</span>
          {t("sale.until", { date: formatShortDate(sale.endsAt) })}
        </span>
      ) : (
        <span className={styles.text}>
          {activeSales.map((s, i) => (
            <Fragment key={s.id}>
              {i > 0 && <span className={styles.dot}>·</span>}
              <span>
                <strong>{getSaleName(s, i18n.language)}</strong> {getSaleDiscountLabel(s)}
              </span>
            </Fragment>
          ))}
        </span>
      )}
      <span className={styles.cta}>
        {t("sale.shopNow")} <ArrowRightOutlined />
      </span>
    </Link>
  );
};

export default SaleStrip;
