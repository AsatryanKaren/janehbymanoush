import { useState, useMemo, useEffect } from "react";
import { Layout } from "antd";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ROUTES } from "src/consts/routes";
import { LANGUAGES } from "src/i18n";
import { LOGO_IMAGE } from "src/consts/assets";
import { useCart } from "src/app/providers/CartProvider";
import { useWishlist } from "src/app/providers/WishlistProvider";
import { useSales } from "src/app/providers/SalesProvider";
import {
  LEFT_NAV_ITEMS,
  RIGHT_NAV_ITEMS,
  ALL_NAV_ITEMS,
  SALE_NAV_ITEM,
  ROUTES_WITHOUT_CONTENT_PADDING_TOP,
  ROUTES_WITH_REDUCED_CONTENT_PADDING_TOP_MOBILE,
} from "./consts";
import ScrollToTop from "src/app/ScrollToTop";
import Header from "./Header";
import MobileDrawer from "./MobileDrawer";
import CartSidebar from "src/components/CartSidebar";
import WishlistSidebar from "src/components/WishlistSidebar";
import Footer from "src/components/Footer";
import SaleStrip from "src/components/SaleStrip";
import styles from "./styles.module.css";

const { Content } = Layout;

const AppLayout: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { totalCount, openSidebar, setOpenSidebar } = useCart();
  const {
    totalCount: wishlistCount,
    openSidebar: wishlistOpen,
    setOpenSidebar: setWishlistOpen,
  } = useWishlist();
  const { hasActiveSale } = useSales();
  /** "Sale" shows in the menu only while a sale is running. */
  const rightNavItems = hasActiveSale ? [SALE_NAV_ITEM, ...RIGHT_NAV_ITEMS] : RIGHT_NAV_ITEMS;
  const allNavItems = hasActiveSale ? [...ALL_NAV_ITEMS, SALE_NAV_ITEM] : ALL_NAV_ITEMS;

  const overlayOpen = drawerOpen || openSidebar || wishlistOpen;
  useEffect(() => {
    if (!overlayOpen) {
      return;
    }
    const scrollY = window.scrollY;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.top = `-${scrollY}px`;
    return () => {
      html.style.overflow = "";
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.top = "";
      window.scrollTo(0, scrollY);
    };
  }, [overlayOpen]);

  const langMenuItems = LANGUAGES.map((lang) => ({
    key: lang.code,
    label: lang.label,
    disabled: i18n.language === lang.code,
  }));
  const currentLangLabel = LANGUAGES.find((l) => l.code === i18n.language)?.label ?? "EN";

  const isActive = (path: string) =>
    path === ROUTES.HOME
      ? location.pathname === path
      : location.pathname.startsWith(path);

  const handleNavClick = (path: string) => {
    navigate(path);
    setDrawerOpen(false);
  };

  const isCatalogRoute = useMemo(() => {
    const p = location.pathname;
    return (
      p === ROUTES.CATALOG ||
      p === ROUTES.WOMEN ||
      p === ROUTES.MEN ||
      p === ROUTES.UNISEX ||
      p === ROUTES.NEW ||
      p === ROUTES.SALE ||
      p.startsWith(ROUTES.CATALOG + "/")
    );
  }, [location.pathname]);

  const isAboutRoute = location.pathname === ROUTES.ABOUT;
  const isHomeRoute = location.pathname === ROUTES.HOME;

  const noContentPaddingTop =
    ROUTES_WITHOUT_CONTENT_PADDING_TOP.includes(location.pathname) ||
    (location.pathname.startsWith("/products/") && location.pathname !== "/products");

  const reducedPaddingTopOnMobile =
    !noContentPaddingTop &&
    (ROUTES_WITH_REDUCED_CONTENT_PADDING_TOP_MOBILE.includes(location.pathname) ||
      location.pathname.startsWith(ROUTES.CATALOG + "/") ||
      location.pathname.startsWith("/products/"));

  const contentClassName = [
    styles.content,
    (isCatalogRoute || isAboutRoute || isHomeRoute) && styles.contentDark,
    noContentPaddingTop && styles.contentNoPaddingTop,
    reducedPaddingTopOnMobile && styles.contentReducedPaddingTopMobile,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Layout>
      <ScrollToTop />
      <SaleStrip />
      <Header
        leftItems={LEFT_NAV_ITEMS}
        rightItems={rightNavItems}
        langMenuItems={langMenuItems}
        currentLangLabel={currentLangLabel}
        isActive={isActive}
        t={t}
        onLanguageChange={({ key }) => void i18n.changeLanguage(key)}
        onOpenMenu={() => setDrawerOpen(true)}
        logoUrl={LOGO_IMAGE}
        logoAlt={t("common.appName")}
        homePath={ROUTES.HOME}
        cartCount={totalCount}
        onOpenCart={() => setOpenSidebar(true)}
        wishlistCount={wishlistCount}
        onOpenWishlist={() => setWishlistOpen(true)}
      />
      <CartSidebar open={openSidebar} onClose={() => setOpenSidebar(false)} />
      <WishlistSidebar open={wishlistOpen} onClose={() => setWishlistOpen(false)} />
      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        items={allNavItems}
        isActive={isActive}
        t={t}
        onNavClick={handleNavClick}
        logoUrl={LOGO_IMAGE}
        logoAlt={t("common.appName")}
        homePath={ROUTES.HOME}
      />
      <Content className={contentClassName}>
        <Outlet />
      </Content>
      <Footer />
    </Layout>
  );
};

export default AppLayout;
