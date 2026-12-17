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
import { adminSalesApi } from "src/api/salesPreview";
import { adminProductsApi } from "src/api/adminProducts";
import { ROUTES } from "src/consts/routes";
import type { ProductCardAdmin } from "src/types/product";
import type { Sale, SaleInput } from "src/types/sale";
import { SALE_DISCOUNT_TYPES } from "src/types/sale";
import { formatPrice } from "src/utils/formatPrice";
import { computeSalePrice, findSaleConflicts, getSaleStatus } from "src/utils/sale";
import { fetchAllPages } from "src/utils/fetchAllPages";
import { SALE_PERCENT_MAX } from "./consts";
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

  const [products, setProducts] = useState<ProductCardAdmin[]>([]);
  const [otherSales, setOtherSales] = useState<Sale[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [conflictText, setConflictText] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      fetchAllPages((page, pageSize) =>
        adminProductsApi.getAll({ Page: String(page), PageSize: String(pageSize) }),
      ).catch(() => [] as ProductCardAdmin[]),
      adminSalesApi.getAll(),
    ]).then(([items, sales]) => {
      if (cancelled) return;
      setProducts(items);
      setOtherSales(sales.filter((s) => s.id !== id));
      const current = id ? sales.find((s) => s.id === id) : undefined;
      if (current) {
        form.setFieldsValue({
          nameEn: current.nameEn,
          nameHy: current.nameHy,
          nameRu: current.nameRu,
          discountType: current.discountType,
          discountValue: current.discountValue,
          dates: [dayjs(current.startsAt), dayjs(current.endsAt)],
        });
        setSelectedIds(current.productIds);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id, form]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.nameEn, p.nameHy, p.nameRu, p.categoryName, p.collectionName]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [products, search]);

  /** Products already in another sale that hasn't ended (shown as a label). */
  const otherSaleByProduct = useMemo(() => {
    const map = new Map<string, Sale>();
    otherSales
      .filter((s) => getSaleStatus(s) !== "ended")
      .forEach((s) => s.productIds.forEach((pid) => map.set(pid, s)));
    return map;
  }, [otherSales]);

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
    if (selectedIds.length === 0) {
      void message.error(t("admin.sales.noProducts"));
      return;
    }
    const input: SaleInput = {
      nameEn: values.nameEn.trim(),
      nameHy: values.nameHy?.trim() ?? "",
      nameRu: values.nameRu?.trim() ?? "",
      discountType: values.discountType,
      discountValue: values.discountValue,
      startsAt: values.dates[0].startOf("day").toISOString(),
      endsAt: values.dates[1].endOf("day").toISOString(),
      productIds: selectedIds,
    };
    const conflicts = findSaleConflicts(input, otherSales);
    if (conflicts.length > 0) {
      const names = conflicts.map(({ productId, sale }) => {
        const p = products.find((x) => x.id === productId);
        return `${p ? productName(p) : productId} (${sale.nameEn})`;
      });
      setConflictText(names.join(", "));
      return;
    }
    setConflictText(null);
    setSaving(true);
    try {
      if (id) await adminSalesApi.update(id, input);
      else await adminSalesApi.create(input);
      void message.success(t("admin.sales.saved"));
      navigate(ROUTES.ADMIN_SALES);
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
        initialValues={{ discountType: SALE_DISCOUNT_TYPES.Percent }}
        className={styles.formCard}
      >
        <Flex vertical gap="middle">
          <Card title={t("admin.sales.sectionDetails")}>
            <Form.Item
              name="nameEn"
              label={t("admin.sales.nameEn")}
              rules={[{ required: true, message: t("admin.sales.nameRequired") }]}
            >
              <Input placeholder="New Year Sale" />
            </Form.Item>
            <Form.Item name="nameHy" label={t("admin.sales.nameHy")}>
              <Input placeholder="Ամանորյա զեղչեր" />
            </Form.Item>
            <Form.Item name="nameRu" label={t("admin.sales.nameRu")}>
              <Input placeholder="Новогодняя распродажа" />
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
                    addonAfter={discountType === SALE_DISCOUNT_TYPES.Percent ? "%" : "֏"}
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
          </Card>

          <Card
            title={t("admin.sales.sectionProducts")}
            extra={
              <Text strong>
                {t("admin.sales.selectedCount", { count: selectedIds.length })}
              </Text>
            }
          >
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

          {conflictText && (
            <Alert
              type="error"
              showIcon
              message={t("admin.sales.conflictTitle")}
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
