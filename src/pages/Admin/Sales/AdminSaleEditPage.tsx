import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  App,
  Button,
  Card,
  DatePicker,
  Flex,
  Form,
  Input,
  InputNumber,
  Radio,
  Segmented,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import type { ColumnsType } from "antd/es/table";
import { useAdminTranslation } from "src/pages/Admin/useAdminTranslation";
import { adminSalesApi } from "src/api/adminSales";
import { adminProductsApi } from "src/api/adminProducts";
import { ROUTES } from "src/consts/routes";
import type { ProductCardAdmin } from "src/types/product";
import type { Sale, SaveSaleRequest } from "src/types/sale";
import { SALE_DISCOUNT_TYPES } from "src/types/sale";
import { formatPrice } from "src/utils/formatPrice";
import { getApiErrorMessage } from "src/utils/apiError";
import { fetchAllPages } from "src/utils/fetchAllPages";
import { computeSalePrice, findSaleConflicts, getSaleStatus } from "src/utils/sale";
import { ADMIN_PRODUCTS_FETCH_PAGE_SIZE, SALE_PERCENT_MAX } from "./consts";
import type { SaleFormValues } from "./types";
import styles from "./styles.module.css";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const productName = (p: ProductCardAdmin): string =>
  p.nameEn ?? p.nameHy ?? p.nameRu ?? p.name ?? "";

const AdminSaleEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { t } = useAdminTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [form] = Form.useForm<SaleFormValues>();
  const discountType = Form.useWatch("discountType", form);
  const discountValue = Form.useWatch("discountValue", form);
  const scope = Form.useWatch("scope", form) ?? "products";

  const [products, setProducts] = useState<ProductCardAdmin[]>([]);
  const [otherSales, setOtherSales] = useState<Sale[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [conflictText, setConflictText] = useState<string | null>(null);
  const [original, setOriginal] = useState<Sale | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      fetchAllPages(
        (page, pageSize) =>
          adminProductsApi.getAll({ Page: String(page), PageSize: String(pageSize) }),
        ADMIN_PRODUCTS_FETCH_PAGE_SIZE,
      ).catch(() => [] as ProductCardAdmin[]),
      adminSalesApi
        .getAll()
        .then((r) => r.items ?? [])
        .catch(() => [] as Sale[]),
    ]).then(([items, sales]) => {
      if (cancelled) return;
      setProducts(items);
      setOtherSales(sales.filter((s) => s.id !== id));
      const current = id ? sales.find((s) => s.id === id) : undefined;
      if (current) {
        setOriginal(current);
        form.setFieldsValue({
          nameEn: current.nameEn,
          nameHy: current.nameHy ?? "",
          nameRu: current.nameRu ?? "",
          discountType: current.discountType,
          discountValue: current.discountValue,
          dates: [dayjs(current.startsAt), dayjs(current.endsAt)],
          scope: current.appliesToAll ? "all" : "products",
        });
        setSelectedIds(current.productIds);
      } else if (id) {
        void message.error(t("admin.sales.notFound"));
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id, form, message, t]);

  /** Products already in another sale that hasn't ended (shown as a label). */
  const otherSaleByProduct = useMemo(() => {
    const map = new Map<string, Sale>();
    otherSales
      .filter((s) => getSaleStatus(s) !== "ended" && !s.appliesToAll)
      .forEach((s) => s.productIds.forEach((pid) => map.set(pid, s)));
    return map;
  }, [otherSales]);

  const otherAllProductsSale = otherSales.find(
    (s) => s.appliesToAll && getSaleStatus(s) !== "ended",
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.nameEn, p.nameHy, p.nameRu, p.categoryName, p.collectionName]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [products, search]);

  const categoryOptions = useMemo(
    () =>
      [...new Set(products.map((p) => p.categoryName ?? p.category).filter(Boolean))]
        .sort()
        .map((c) => ({ label: c as string, value: c as string })),
    [products],
  );

  const collectionOptions = useMemo(
    () =>
      [...new Set(products.map((p) => p.collectionName).filter(Boolean))]
        .sort()
        .map((c) => ({ label: c as string, value: c as string })),
    [products],
  );

  const addMatching = (match: (p: ProductCardAdmin) => boolean) => {
    const ids = products.filter(match).map((p) => p.id);
    setSelectedIds((prev) => [...new Set([...prev, ...ids])]);
    void message.success(t("admin.sales.addedCount", { count: ids.length }));
  };

  const salePriceOf = (price: number | undefined): number | null => {
    if (price == null || !discountValue) return null;
    return computeSalePrice(price, discountType ?? SALE_DISCOUNT_TYPES.Percent, discountValue);
  };

  const columns: ColumnsType<ProductCardAdmin> = [
    {
      title: t("admin.columnImage"),
      key: "img",
      width: 64,
      render: (_: unknown, p: ProductCardAdmin) =>
        p.mainImageUrl ? (
          <img src={p.mainImageUrl} alt="" className={styles.thumb} />
        ) : (
          <span className={styles.muted}>—</span>
        ),
    },
    {
      title: t("admin.columnName"),
      key: "name",
      render: (_: unknown, p: ProductCardAdmin) => {
        const other = otherSaleByProduct.get(p.id);
        return (
          <>
            {productName(p)}
            {other && (
              <Tag color="orange" className={styles.inSaleTag}>
                {t("admin.sales.inOtherSale", { name: other.nameEn })}
              </Tag>
            )}
          </>
        );
      },
    },
    {
      title: t("admin.sales.columnCategory"),
      key: "category",
      render: (_: unknown, p: ProductCardAdmin) => p.categoryName ?? p.category ?? "—",
    },
    {
      title: t("admin.sales.columnPrice"),
      key: "price",
      width: 220,
      render: (_: unknown, p: ProductCardAdmin) => {
        const price = p.price ?? 0;
        const sale = selectedIds.includes(p.id) ? salePriceOf(price) : null;
        if (sale == null) return formatPrice(price, "AMD");
        return (
          <>
            <s className={styles.oldPrice}>{formatPrice(price, "AMD")}</s>
            <span className={styles.newPrice}>{formatPrice(sale, "AMD")}</span>
          </>
        );
      },
    },
  ];

  const handleSave = async (values: SaleFormValues) => {
    const appliesToAll = values.scope === "all";
    if (!appliesToAll && selectedIds.length === 0) {
      void message.error(t("admin.sales.noProducts"));
      return;
    }
    const body: SaveSaleRequest = {
      nameEn: values.nameEn.trim(),
      nameHy: values.nameHy?.trim() || null,
      nameRu: values.nameRu?.trim() || null,
      discountType: values.discountType,
      discountValue: values.discountValue,
      // Days left as they were keep their exact time, so saving a name change
      // doesn't move the start or bring an ended sale back to life.
      startsAt:
        original && values.dates[0].isSame(dayjs(original.startsAt), "day")
          ? original.startsAt
          : values.dates[0].startOf("day").toISOString(),
      endsAt:
        original && values.dates[1].isSame(dayjs(original.endsAt), "day")
          ? original.endsAt
          : values.dates[1].endOf("day").toISOString(),
      appliesToAll,
      productIds: appliesToAll ? [] : selectedIds,
    };

    if (!dayjs(body.endsAt).isAfter(dayjs()) && body.endsAt !== original?.endsAt) {
      void message.error(t("admin.sales.endInPast"));
      return;
    }

    if (body.discountType === SALE_DISCOUNT_TYPES.Amount) {
      const prices = (appliesToAll ? products : products.filter((p) => selectedIds.includes(p.id)))
        .map((p) => p.price)
        .filter((price): price is number => price != null);
      const cheapest = prices.length > 0 ? Math.min(...prices) : null;
      if (cheapest != null && body.discountValue >= cheapest) {
        void message.error(t("admin.sales.amountTooHigh", { price: formatPrice(cheapest, "AMD") }));
        return;
      }
    }

    const conflicts = findSaleConflicts(body, otherSales);
    if (conflicts.length > 0) {
      const names = [
        ...new Set(
          conflicts.map(({ productId, sale }) => {
            if (productId == null) return t("admin.sales.conflictAll", { name: sale.nameEn });
            const p = products.find((x) => x.id === productId);
            return `${p ? productName(p) : productId} (${sale.nameEn})`;
          }),
        ),
      ];
      setConflictText(names.join(", "));
      return;
    }
    setConflictText(null);
    setSaving(true);
    try {
      if (id) await adminSalesApi.update(id, body);
      else await adminSalesApi.create(body);
      void message.success(t("admin.sales.saved"));
      navigate(ROUTES.ADMIN_SALES);
    } catch (e) {
      void message.error(getApiErrorMessage(e) ?? t("admin.sales.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Spin />;
  }

  return (
    <>
      <Flex align="center" gap="middle" className={styles.header}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(ROUTES.ADMIN_SALES)} />
        <Title level={2} className={styles.title}>
          {isEdit ? t("admin.sales.editTitle") : t("admin.sales.create")}
        </Title>
      </Flex>
      <Form<SaleFormValues>
        form={form}
        layout="vertical"
        onFinish={handleSave}
        initialValues={{ discountType: SALE_DISCOUNT_TYPES.Percent, scope: "products" }}
        className={styles.formCard}
      >
        <Flex vertical gap="middle">
          <Card title={t("admin.sales.sectionDetails")}>
            <Form.Item
              name="nameEn"
              label={t("admin.sales.nameEn")}
              rules={[{ required: true, whitespace: true, message: t("admin.sales.nameRequired") }]}
            >
              <Input placeholder="New Year Sale" maxLength={200} />
            </Form.Item>
            <Form.Item name="nameHy" label={t("admin.sales.nameHy")}>
              <Input placeholder="Ամանորյա զեղչեր" maxLength={200} />
            </Form.Item>
            <Form.Item name="nameRu" label={t("admin.sales.nameRu")}>
              <Input placeholder="Новогодняя распродажа" maxLength={200} />
            </Form.Item>
            <Form.Item label={t("admin.sales.discount")} required>
              <div className={styles.discountRow}>
                <Form.Item name="discountType" noStyle>
                  <Segmented
                    options={[
                      { label: t("admin.sales.percent"), value: SALE_DISCOUNT_TYPES.Percent },
                      { label: t("admin.sales.amount"), value: SALE_DISCOUNT_TYPES.Amount },
                    ]}
                  />
                </Form.Item>
                <Form.Item
                  name="discountValue"
                  noStyle
                  rules={[{ required: true, message: t("admin.sales.discountRequired") }]}
                >
                  <InputNumber
                    min={1}
                    max={discountType === SALE_DISCOUNT_TYPES.Percent ? SALE_PERCENT_MAX : undefined}
                    suffix={discountType === SALE_DISCOUNT_TYPES.Percent ? "%" : "֏"}
                    className={styles.discountValue}
                  />
                </Form.Item>
              </div>
            </Form.Item>
            <Form.Item
              name="dates"
              label={t("admin.sales.dates")}
              rules={[{ required: true, message: t("admin.sales.datesRequired") }]}
              extra={t("admin.sales.datesHint")}
            >
              <RangePicker format="DD MMM YYYY" />
            </Form.Item>
            <Form.Item name="scope" label={t("admin.sales.appliesTo")}>
              <Radio.Group>
                <Radio value="products">{t("admin.sales.scopeProducts")}</Radio>
                <Radio value="all">{t("admin.sales.scopeAll")}</Radio>
              </Radio.Group>
            </Form.Item>
          </Card>

          {scope === "all" ? (
            <Alert
              type="info"
              showIcon
              title={t("admin.sales.allProductsInfo", { count: products.length })}
            />
          ) : (
            <Card
              title={t("admin.sales.sectionProducts")}
              extra={
                <Text strong>{t("admin.sales.selectedCount", { count: selectedIds.length })}</Text>
              }
            >
              {otherAllProductsSale && (
                <Alert
                  type="warning"
                  showIcon
                  className={styles.cardAlert}
                  title={t("admin.sales.allSaleExists", { name: otherAllProductsSale.nameEn })}
                />
              )}
              <div className={styles.toolbar}>
                <Input.Search
                  allowClear
                  placeholder={t("admin.sales.searchProducts")}
                  onChange={(e) => setSearch(e.target.value)}
                  className={styles.search}
                />
                <Select
                  placeholder={t("admin.sales.addCategory")}
                  options={categoryOptions}
                  value={null}
                  onChange={(c: string) =>
                    addMatching((p) => (p.categoryName ?? p.category) === c)
                  }
                  className={styles.quickAdd}
                />
                <Select
                  placeholder={t("admin.sales.addCollection")}
                  options={collectionOptions}
                  value={null}
                  onChange={(c: string) => addMatching((p) => p.collectionName === c)}
                  className={styles.quickAdd}
                />
                {selectedIds.length > 0 && (
                  <Button onClick={() => setSelectedIds([])}>
                    {t("admin.sales.clearSelection")}
                  </Button>
                )}
              </div>
              <Table<ProductCardAdmin>
                rowKey="id"
                size="small"
                dataSource={filteredProducts}
                columns={columns}
                pagination={{ pageSize: 10, showSizeChanger: false }}
                rowSelection={{
                  selectedRowKeys: selectedIds,
                  preserveSelectedRowKeys: true,
                  onChange: (keys) => setSelectedIds(keys.map(String)),
                }}
              />
            </Card>
          )}

          {conflictText && (
            <Alert
              type="error"
              showIcon
              title={t("admin.sales.conflictTitle")}
              description={conflictText}
            />
          )}

          <Space>
            <Button type="primary" htmlType="submit" loading={saving}>
              {t("admin.sales.save")}
            </Button>
            <Button onClick={() => navigate(ROUTES.ADMIN_SALES)}>{t("admin.cancel")}</Button>
          </Space>
        </Flex>
      </Form>
    </>
  );
};

export default AdminSaleEditPage;
