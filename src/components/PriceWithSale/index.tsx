import { useTranslation } from "react-i18next";
import { formatPrice } from "src/utils/formatPrice";
import type { PriceWithSaleProps } from "./types";
import styles from "./styles.module.css";

const CURRENCY = "AMD";

/** Price, or sale price with the old price crossed out. */
const PriceWithSale: React.FC<PriceWithSaleProps> = ({
  price,
  sale,
  size = "card",
  priceClassName,
}) => {
  const { t, i18n } = useTranslation();
  const rootClass = size === "page" ? styles.rootPage : styles.root;

  if (!sale) {
    return <span className={priceClassName}>{formatPrice(price, CURRENCY, i18n.language)}</span>;
  }

  return (
    <span className={rootClass}>
      <span className={`${priceClassName ?? ""} ${styles.salePrice}`}>
        {formatPrice(sale.salePrice, CURRENCY, i18n.language)}
      </span>
      <s className={styles.oldPrice} aria-label={t("sale.oldPrice")}>
        {formatPrice(sale.originalPrice, CURRENCY, i18n.language)}
      </s>
    </span>
  );
};

export default PriceWithSale;
