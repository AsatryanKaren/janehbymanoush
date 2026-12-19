import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Table,
  Space,
  Popconfirm,
  Typography,
  Flex,
  Image,
  Tag,
  App,
  Input,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAdminTranslation } from "src/pages/Admin/useAdminTranslation";
import { adminProductsApi } from "src/api/adminProducts";
import {
  ROUTES,
  ADMIN_PRODUCTS_PAGE_PARAM,
  ADMIN_PRODUCTS_PAGE_SIZE_PARAM,
  ADMIN_PRODUCTS_SEARCH_PARAM,
  buildAdminProductEditPath,
  buildAdminProductViewPath,
  buildAdminProductDuplicatePath,
  parseAdminProductsListQuery,
} from "src/consts/routes";
import { formatPrice } from "src/utils/formatPrice";
import type { ProductCardAdmin } from "src/types/product";
import ProductSalePrice from "src/pages/Admin/Sales/ProductSalePrice";
import { useAdminSales } from "src/pages/Admin/Sales/useAdminSales";
import type { ColumnsType } from "antd/es/table";
import { ADMIN_PRODUCTS_SEARCH_DEBOUNCE_MS, ADMIN_PRODUCTS_SEARCH_MAX_LENGTH } from "./consts";
import styles from "./AdminProductsListPage.module.css";

const { Title } = Typography;

const getProductName = (row: ProductCardAdmin, locale: string): string => {
  if (locale === "hy" && row.nameHy) return row.nameHy;
  if (locale === "ru" && row.nameRu) return row.nameRu;
  return row.nameEn ?? row.nameHy ?? row.nameRu ?? row.name ?? "";
};

const AdminProductsListPage: React.FC = () => {
  const { t, language } = useAdminTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    page: urlPage,
    pageSize: urlPageSize,
    search: urlSearch,
  } = useMemo(() => parseAdminProductsListQuery(searchParams), [searchParams]);
  const listPagination = useMemo(
    () => ({ page: urlPage, pageSize: urlPageSize, search: urlSearch }),
    [urlPage, urlPageSize, urlSearch],
  );
  const [products, setProducts] = useState<ProductCardAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const sales = useAdminSales();

  // What is typed in the search box; the URL (?q=) follows it after a short pause.
  const [searchText, setSearchText] = useState(urlSearch ?? "");
  const applySearch = useCallback(
    (text: string) => {
      const next = text.trim();
      if (next === (urlSearch ?? "")) return;
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          if (next) params.set(ADMIN_PRODUCTS_SEARCH_PARAM, next);
          else params.delete(ADMIN_PRODUCTS_SEARCH_PARAM);
          params.delete(ADMIN_PRODUCTS_PAGE_PARAM);
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams, urlSearch],
  );
  useEffect(() => {
    const timer = window.setTimeout(() => applySearch(searchText), ADMIN_PRODUCTS_SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchText, applySearch]);
  // Back/forward in the browser changes ?q=: show that text in the box.
  useEffect(() => {
    setSearchText((current) => (current.trim() === (urlSearch ?? "") ? current : urlSearch ?? ""));
  }, [urlSearch]);

  // Only the answer to the latest request is shown (fast typing can send several).
  const latestRequest = useRef(0);

  const fetchProducts = useCallback(
    (pageNum: number, size: number, search: string | undefined) => {
      const requestId = ++latestRequest.current;
      setLoading(true);
      adminProductsApi
        .getAll({
          Page: String(pageNum),
          PageSize: String(size),
          ...(search ? { Search: search } : {}),
        })
        .then((res) => {
          if (requestId !== latestRequest.current) return;
          setProducts(res.items ?? []);
          setTotal(res.total ?? 0);
          const resolvedPage = res.page ?? pageNum;
          const resolvedSize = res.pageSize ?? size;
          if (resolvedPage !== urlPage || resolvedSize !== urlPageSize) {
            setSearchParams(
              (prev) => {
                const next = new URLSearchParams(prev);
                if (resolvedPage <= 1) next.delete(ADMIN_PRODUCTS_PAGE_PARAM);
                else next.set(ADMIN_PRODUCTS_PAGE_PARAM, String(resolvedPage));
                if (resolvedSize === 12) next.delete(ADMIN_PRODUCTS_PAGE_SIZE_PARAM);
                else next.set(ADMIN_PRODUCTS_PAGE_SIZE_PARAM, String(resolvedSize));
                return next;
              },
              { replace: true },
            );
          }
        })
        .catch(() => {
          if (requestId !== latestRequest.current) return;
          setProducts([]);
          setTotal(0);
          void message.error(t("admin.loadListFailed"));
        })
        .finally(() => {
          if (requestId === latestRequest.current) setLoading(false);
        });
    },
    [message, setSearchParams, t, urlPage, urlPageSize],
  );

  useEffect(() => {
    fetchProducts(urlPage, urlPageSize, urlSearch);
  }, [fetchProducts, urlPage, urlPageSize, urlSearch]);

  const handleTableChange = (pagination: { current?: number; pageSize?: number }) => {
    const nextPage = pagination.current ?? 1;
    const nextSize = pagination.pageSize ?? urlPageSize;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextPage <= 1) next.delete(ADMIN_PRODUCTS_PAGE_PARAM);
      else next.set(ADMIN_PRODUCTS_PAGE_PARAM, String(nextPage));
      if (nextSize === 12) next.delete(ADMIN_PRODUCTS_PAGE_SIZE_PARAM);
      else next.set(ADMIN_PRODUCTS_PAGE_SIZE_PARAM, String(nextSize));
      return next;
    });
  };

  const handleDelete = async (id: string) => {
    try {
      await adminProductsApi.delete(id);
      void message.success(t("admin.deleteSuccess"));
      fetchProducts(urlPage, urlPageSize, urlSearch);
    } catch {
      void message.error(t("admin.deleteFailed"));
    }
  };

  const columns: ColumnsType<ProductCardAdmin> = [
    {
      title: t("admin.columnImage"),
      dataIndex: "mainImageUrl",
      key: "mainImageUrl",
      width: 80,
      render: (url: string) =>
        url ? (
          <Image
            src={url}
            alt=""
            width={48}
            height={48}
            style={{ objectFit: "cover" }}
          />
        ) : (
          <span style={{ color: "#999" }}>—</span>
        ),
    },
    {
      title: t("admin.columnName"),
      dataIndex: "name",
      key: "name",
      sorter: (a, b) =>
        getProductName(a, language).localeCompare(
          getProductName(b, language),
        ),
      render: (_: string, record: ProductCardAdmin) => (
        <Link to={buildAdminProductViewPath(record.id, listPagination)}>
          {getProductName(record, language)}
        </Link>
      ),
    },
    {
      title: t("admin.columnCategory"),
      dataIndex: "categoryName",
      key: "categoryName",
    },
    {
      title: t("admin.columnCollection"),
      dataIndex: "collectionName",
      key: "collectionName",
    },
    {
      title: t("admin.columnPrice"),
      dataIndex: "price",
      key: "price",
      width: sales.length > 0 ? 230 : undefined,
      render: (price: number, p: ProductCardAdmin) =>
        sales.length > 0 ? (
          <ProductSalePrice productId={p.id} price={price ?? 0} sales={sales} />
        ) : (
          formatPrice(price ?? 0, "AMD", language)
        ),
      sorter: (a, b) => (a.price ?? 0) - (b.price ?? 0),
    },
    {
      title: t("admin.columnInStock"),
      dataIndex: "inStock",
      key: "inStock",
      render: (inStock: boolean) =>
        inStock ? (
          <Tag color="green">{t("common.yes")}</Tag>
        ) : (
          <Tag color="default">{t("common.no")}</Tag>
        ),
    },
    {
      title: t("admin.columnActive"),
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean) =>
        isActive ? (
          <Tag color="green">{t("common.yes")}</Tag>
        ) : (
          <Tag color="default">{t("common.no")}</Tag>
        ),
    },
    {
      title: t("admin.columnNew"),
      dataIndex: "isNew",
      key: "isNew",
      render: (isNew: boolean) =>
        isNew ? (
          <Tag color="blue">{t("common.yes")}</Tag>
        ) : (
          <Tag color="default">{t("common.no")}</Tag>
        ),
    },
    {
      title: t("admin.columnActions"),
      key: "actions",
      fixed: "right",
      width: 132,
      render: (_: unknown, record: ProductCardAdmin) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => navigate(buildAdminProductEditPath(record.id, listPagination))}
            aria-label={t("admin.edit")}
          />
          <Button
            type="text"
            icon={<CopyOutlined />}
            onClick={() =>
              navigate(buildAdminProductDuplicatePath(record.id, listPagination))
            }
            aria-label={t("admin.duplicateProduct")}
          />
          <Popconfirm
            title={t("admin.deleteConfirm")}
            onConfirm={() => handleDelete(record.id)}
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label={t("admin.deleteProduct")}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <Flex align="center" gap="large" wrap>
        <Title level={2}>{t("admin.products")}</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate(ROUTES.ADMIN_PRODUCT_NEW)}
        >
          {t("admin.addProduct")}
        </Button>
      </Flex>
      <Input.Search
        className={styles.search}
        placeholder={t("admin.searchProductsPlaceholder")}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        onSearch={(value) => {
          setSearchText(value);
          applySearch(value);
        }}
        maxLength={ADMIN_PRODUCTS_SEARCH_MAX_LENGTH}
        allowClear
        enterButton
        size="large"
        aria-label={t("admin.searchProductsPlaceholder")}
      />
      <Table<ProductCardAdmin>
        dataSource={products}
        columns={columns}
        rowKey="id"
        loading={loading}
        locale={
          urlSearch
            ? { emptyText: t("admin.noSearchResults", { query: urlSearch }) }
            : undefined
        }
        scroll={{ x: 900 }}
        pagination={{
          current: urlPage,
          pageSize: urlPageSize,
          total,
          showSizeChanger: true,
          pageSizeOptions: ["12", "20", "50"],
          showTotal: (totalCount) =>
            t("admin.paginationTotal", { total: totalCount }),
        }}
        onChange={handleTableChange}
      />
    </>
  );
};

export default AdminProductsListPage;
