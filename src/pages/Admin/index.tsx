import { Layout, Menu } from "antd";
import {
  ShoppingOutlined,
  FolderOutlined,
  TagsOutlined,
  FileTextOutlined,
  StarOutlined,
  AuditOutlined,
  PictureOutlined,
  HomeOutlined,
  LogoutOutlined,
  TeamOutlined,
  PercentageOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAdminAuth } from "src/app/providers/AdminAuthProvider";
import { ROUTES } from "src/consts/routes";
import { LOGO_IMAGE } from "src/consts/assets";
import { useAdminTranslation } from "./useAdminTranslation";
import styles from "./styles.module.css";

const { Sider, Content } = Layout;

const AdminLayout: React.FC = () => {
  const { t } = useAdminTranslation();
  const { logout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: ROUTES.ADMIN_PRODUCTS,
      icon: <ShoppingOutlined />,
      label: t("admin.products"),
    },
    {
      key: ROUTES.ADMIN_COLLECTIONS,
      icon: <FolderOutlined />,
      label: t("admin.collections.title"),
    },
    {
      key: ROUTES.ADMIN_CATEGORIES,
      icon: <TagsOutlined />,
      label: t("admin.categories.title"),
    },
    {
      key: ROUTES.ADMIN_MASTERS,
      icon: <TeamOutlined />,
      label: t("admin.masters.title"),
    },
    {
      key: ROUTES.ADMIN_SALES,
      icon: <PercentageOutlined />,
      label: t("admin.sales.title"),
    },
    {
      key: ROUTES.ADMIN_ORDERS,
      icon: <FileTextOutlined />,
      label: t("admin.orders"),
    },
    {
      key: ROUTES.ADMIN_BESTSELLERS,
      icon: <StarOutlined />,
      label: t("admin.bestsellers.title"),
    },
    {
      key: ROUTES.ADMIN_LOGS,
      icon: <AuditOutlined />,
      label: t("admin.logs.title"),
    },
    {
      key: ROUTES.ADMIN_BANNER_CONTENT,
      icon: <PictureOutlined />,
      label: t("admin.homeBanner"),
    },
    {
      key: ROUTES.HOME,
      icon: <HomeOutlined />,
      label: t("admin.backToSite"),
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: t("admin.logout"),
    },
  ];

  const ordersSectionSelected =
    location.pathname === ROUTES.ADMIN_ORDERS ||
    location.pathname.startsWith("/admin/order/");

  const salesSectionSelected = location.pathname.startsWith(ROUTES.ADMIN_SALES);

  const menuSelectedKey =
    ordersSectionSelected ? ROUTES.ADMIN_ORDERS
    : salesSectionSelected ? ROUTES.ADMIN_SALES
    : location.pathname;

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === "logout") {
      logout();
      navigate(ROUTES.ADMIN_LOGIN, { replace: true });
    } else {
      navigate(key);
    }
  };

  return (
    <Layout className={styles.root}>
      <Sider className={styles.sider} breakpoint="lg" collapsedWidth="0">
        <Link to={ROUTES.ADMIN_PRODUCTS} className={styles.logo}>
          <img src={LOGO_IMAGE} alt={t("admin.panelTitle")} />
        </Link>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[menuSelectedKey]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Content className={styles.content}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
