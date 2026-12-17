import { useState } from "react";
import { Button, Tag, Typography } from "antd";
import {
  MinusOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  HeartFilled,
  HeartOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import RingSizeSelector from "src/components/RingSizeSelector";
import { useCart } from "src/app/providers/CartProvider";
import { useWishlist } from "src/app/providers/WishlistProvider";
import { cartItemFromProduct } from "src/utils/cartItemFromProduct";
import { isRingCategoryFromProduct } from "src/utils/isRingItem";
import { getProductCollectionName } from "src/utils/productLocale";
import { GENDER_I18N_KEYS, genderFromApi } from "src/types/product";
import { useSales } from "src/app/providers/SalesProvider";
import PriceWithSale from "src/components/PriceWithSale";
import { getSaleName } from "src/utils/sale";
import { formatShortDate } from "src/utils/formatShortDate";
import { formatPrice } from "src/utils/formatPrice";
import type { ProductInfoProps } from "./types";
import styles from "./styles.module.css";

const { Title, Paragraph } = Typography;

const ProductInfo: React.FC<ProductInfoProps> = ({ product, name, description }) => {
  const { t, i18n } = useTranslation();
  const { addItem, setOpenSidebar } = useCart();
  const { isInWishlist, toggleItem } = useWishlist();
  const inWishlist = isInWishlist(product.id);
  const { getProductSale } = useSales();
  const sale = getProductSale(product.id, product.price);
  const [quantity, setQuantity] = useState(1);
  const [ringSize, setRingSize] = useState<number | null>(null);
  const [ringSizeIsCustom, setRingSizeIsCustom] = useState(false);

  const isAvailable = product.isActive !== false;
  const isInStock = product.inStock !== false;
  const collectionLabel = getProductCollectionName(product, i18n.language);
  const gender =
    product.gender !== undefined && product.gender !== null
      ? genderFromApi(product.gender)
      : null;

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addItem(
      {
        ...cartItemFromProduct(product),
        price: sale?.salePrice ?? product.price ?? 0,
        ...(ringSize != null && { ringSize, ringSizeIsCustom }),
      },
      quantity,
    );
    setOpenSidebar(true);
  };

  return (
    <div className={styles.wrapper}>
      {collectionLabel !== "" && (
        <div className={styles.collectionLabel}>«{collectionLabel}»</div>
      )}
      <Title level={2} className={styles.productTitle} style={{ margin: 0 }}>
        {name}
      </Title>
      <div className={styles.priceRow}>
        <PriceWithSale
          price={product.price ?? 0}
          sale={sale}
          size="page"
          priceClassName={styles.price}
        />
        {gender !== null && <Tag>{t(GENDER_I18N_KEYS[gender])}</Tag>}
        <Tag
          className={
            isInStock ? styles.availabilityTag : styles.availabilityTagOutOfStock
          }
        >
          {isInStock ? t("product.available") : t("product.outOfStock")}
        </Tag>
      </div>
      {sale && (
        <div className={styles.salePanel}>
          <span className={styles.salePanelBadge}>−{sale.percentOff}%</span>
          <div className={styles.salePanelText}>
            <span className={styles.salePanelTitle}>
              {getSaleName(sale.sale, i18n.language)}
            </span>
            <span className={styles.salePanelMeta}>
              {t("sale.youSave", {
                amount: formatPrice(sale.originalPrice - sale.salePrice, "AMD", i18n.language),
              })}{" "}
              · {t("sale.until", { date: formatShortDate(sale.sale.endsAt) })}
            </span>
          </div>
        </div>
      )}
      {description !== "" && (
        <Paragraph className={styles.description} style={{ marginBottom: 0 }}>
          {description}
        </Paragraph>
      )}
      {isRingCategoryFromProduct(product) && (
        <RingSizeSelector
          value={ringSize}
          isCustom={ringSizeIsCustom}
          onChange={(value, isCustom) => {
            setRingSize(value);
            setRingSizeIsCustom(isCustom);
          }}
        />
      )}
      <div>
        <span className={styles.quantityLabel}>{t("product.quantity")}</span>
        <div className={styles.quantityWrapper}>
          <div className={styles.quantityControls}>
            <Button
              type="text"
              icon={<MinusOutlined />}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className={styles.quantityBtn}
              aria-label={t("product.quantityDecrease")}
            />
            <span className={styles.quantityValue}>{quantity}</span>
            <Button
              type="text"
              icon={<PlusOutlined />}
              onClick={() => setQuantity((q) => q + 1)}
              className={styles.quantityBtn}
              aria-label={t("product.quantityIncrease")}
            />
          </div>
        </div>
      </div>
      <div className={styles.jewelryDetails}>
        <SafetyCertificateOutlined className={styles.jewelryDetailsIcon} />
        <span>{t("product.jewelryDetails")}</span>
      </div>
      <div className={styles.ctaButton}>
        <Button
          type="primary"
          size="large"
          icon={<ShoppingOutlined />}
          disabled={!isAvailable}
          block
          className={styles.orderButton}
          onClick={handleAddToCart}
        >
          {isAvailable ? t("product.addToCart") : t("product.unavailable")}
        </Button>
        <Button
          size="large"
          icon={inWishlist ? <HeartFilled /> : <HeartOutlined />}
          className={inWishlist ? styles.wishlistButtonActive : styles.wishlistButton}
          onClick={() => toggleItem(cartItemFromProduct(product))}
          aria-pressed={inWishlist}
          aria-label={inWishlist ? t("wishlist.remove") : t("wishlist.add")}
        />
      </div>
    </div>
  );
};

export default ProductInfo;
