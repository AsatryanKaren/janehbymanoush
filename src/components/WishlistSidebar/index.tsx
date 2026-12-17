import { Drawer, Button, Typography } from "antd";
import { DeleteOutlined, HeartOutlined, ShoppingOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCart } from "src/app/providers/CartProvider";
import { useWishlist } from "src/app/providers/WishlistProvider";
import { ROUTES, buildProductPath } from "src/consts/routes";
import { useSales } from "src/app/providers/SalesProvider";
import PriceWithSale from "src/components/PriceWithSale";
import { getProductName, getProductDescription } from "src/utils/productLocale";
import type { WishlistItem } from "src/types/wishlist";
import type { WishlistSidebarProps } from "./types";
import styles from "./styles.module.css";

const { Text } = Typography;

const WishlistSidebar: React.FC<WishlistSidebarProps> = ({ open, onClose }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { items, removeItem } = useWishlist();
  const { addItem: addToBag, setOpenSidebar: setBagOpen } = useCart();
  const { getProductSale } = useSales();

  const lang = i18n.language;

  /** Moves the item to the bag (quantity 1) and opens the bag. */
  const handleMoveToBag = (item: WishlistItem) => {
    const sale = getProductSale(item.id, item.price);
    addToBag({ ...item, price: sale?.salePrice ?? item.price }, 1);
    removeItem(item.id);
    onClose();
    setBagOpen(true);
  };

  return (
    <Drawer
      title={<span className={styles.title}>{t("wishlist.title")}</span>}
      placement="right"
      onClose={onClose}
      open={open}
      size={400}
      classNames={{ wrapper: styles.drawer }}
      closable={{ placement: "end" }}
      destroyOnClose
    >
      <div className={styles.list}>
        {items.length === 0 ? (
          <div className={styles.emptyWrap}>
            <div className={styles.emptyState}>
              <div className={styles.emptyIconWrap} aria-hidden>
                <HeartOutlined className={styles.emptyIcon} />
              </div>
              <Text className={styles.emptyMessage}>{t("wishlist.empty")}</Text>
              <Button
                type="primary"
                className={styles.emptyCta}
                onClick={() => {
                  onClose();
                  navigate(ROUTES.CATALOG);
                }}
              >
                {t("cart.continueShopping")}
              </Button>
            </div>
          </div>
        ) : (
          items.map((item) => {
            const name = getProductName(item, lang);
            const description = getProductDescription(item, lang);
            const imgUrl = item.mainImageUrl ?? undefined;
            const productPath = item.slug ? buildProductPath(item.slug) : null;
            const imageNode = imgUrl ? (
              <img src={encodeURI(imgUrl)} alt={name} className={styles.image} />
            ) : (
              <div className={styles.image} />
            );
            return (
              <div key={item.id} className={styles.item}>
                {productPath ? (
                  <Link
                    to={productPath}
                    onClick={onClose}
                    className={styles.imageWrap}
                    aria-label={name}
                  >
                    {imageNode}
                  </Link>
                ) : (
                  <div className={styles.imageWrap}>{imageNode}</div>
                )}
                <div className={styles.itemBody}>
                  {productPath ? (
                    <Link
                      to={productPath}
                      onClick={onClose}
                      className={styles.itemTextLink}
                    >
                      <span className={styles.itemName}>{name}</span>
                      {description ? (
                        <span className={styles.itemDesc}>{description}</span>
                      ) : null}
                    </Link>
                  ) : (
                    <>
                      <span className={styles.itemName}>{name}</span>
                      {description ? (
                        <span className={styles.itemDesc}>{description}</span>
                      ) : null}
                    </>
                  )}
                  <div className={styles.itemMeta}>
                    <span className={styles.itemPrice}>
                      <PriceWithSale
                        price={item.price ?? 0}
                        sale={getProductSale(item.id, item.price)}
                      />
                    </span>
                  </div>
                  <div className={styles.itemActions}>
                    <Button
                      type="primary"
                      size="small"
                      icon={<ShoppingOutlined />}
                      className={styles.moveToBagBtn}
                      onClick={() => handleMoveToBag(item)}
                    >
                      {t("wishlist.moveToBag")}
                    </Button>
                    <Button
                      type="text"
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => removeItem(item.id)}
                      aria-label={t("wishlist.remove")}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Drawer>
  );
};

export default WishlistSidebar;
