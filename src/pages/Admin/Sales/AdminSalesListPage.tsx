import { useCallback, useEffect, useState } from "react";
import { App, Button, Flex, Popconfirm, Space, Table, Tag, Typography } from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  StopOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import type { ColumnsType } from "antd/es/table";
import { useAdminTranslation } from "src/pages/Admin/useAdminTranslation";
import { adminSalesApi } from "src/api/adminSales";
import { getApiErrorMessage } from "src/utils/apiError";
import { ROUTES, buildAdminSaleEditPath } from "src/consts/routes";
import type { Sale } from "src/types/sale";
import { SALE_DISCOUNT_TYPES } from "src/types/sale";
import { formatPrice } from "src/utils/formatPrice";
import { getSaleStatus } from "src/utils/sale";
import { SALE_STATUS_COLORS, formatSaleDate } from "./consts";
import styles from "./styles.module.css";

const { Title } = Typography;

const AdminSalesListPage: React.FC = () => {
  const { t } = useAdminTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    void adminSalesApi
      .getAll()
      .then((res) => setSales(res.items ?? []))
      .catch((e: unknown) => void message.error(getApiErrorMessage(e) ?? t("admin.sales.loadFailed")))
      .finally(() => setLoading(false));
  }, [message, t]);

  useEffect(() => {
    load();
  }, [load]);

  const handleEndNow = async (id: string) => {
    try {
      await adminSalesApi.endNow(id);
      void message.success(t("admin.sales.endedMessage"));
      load();
    } catch (e) {
      void message.error(getApiErrorMessage(e) ?? t("admin.sales.saveFailed"));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminSalesApi.delete(id);
      void message.success(t("admin.deleteSuccess"));
      load();
    } catch (e) {
      void message.error(getApiErrorMessage(e) ?? t("admin.deleteFailed"));
    }
  };

  const columns: ColumnsType<Sale> = [
    {
      title: t("admin.sales.columnName"),
      key: "name",
      render: (_: unknown, s: Sale) => s.nameEn || s.nameHy || s.nameRu,
    },
    {
      title: t("admin.sales.columnDiscount"),
      key: "discount",
      width: 130,
      render: (_: unknown, s: Sale) =>
        s.discountType === SALE_DISCOUNT_TYPES.Percent
          ? `−${s.discountValue}%`
          : `−${formatPrice(s.discountValue, "AMD")}`,
    },
    {
      title: t("admin.sales.columnDates"),
      key: "dates",
      render: (_: unknown, s: Sale) =>
        `${formatSaleDate(s.startsAt)} – ${formatSaleDate(s.endsAt)}`,
    },
    {
      title: t("admin.sales.columnProducts"),
      key: "products",
      width: 130,
      render: (_: unknown, s: Sale) =>
        s.appliesToAll ? <Tag color="gold">{t("admin.sales.allProducts")}</Tag> : s.productIds.length,
    },
    {
      title: t("admin.sales.columnStatus"),
      key: "status",
      width: 120,
      render: (_: unknown, s: Sale) => {
        const status = getSaleStatus(s);
        return (
          <Tag color={SALE_STATUS_COLORS[status]}>
            {t(`admin.sales.status.${status}`)}
          </Tag>
        );
      },
    },
    {
      title: t("admin.columnActions"),
      key: "actions",
      width: 260,
      render: (_: unknown, s: Sale) => {
        const status = getSaleStatus(s);
        return (
          <Space>
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => navigate(buildAdminSaleEditPath(s.id))}
            >
              {t("admin.edit")}
            </Button>
            {status !== "ended" && (
              <Popconfirm
                title={t("admin.sales.endNowConfirm")}
                onConfirm={() => handleEndNow(s.id)}
              >
                <Button size="small" icon={<StopOutlined />}>
                  {t("admin.sales.endNow")}
                </Button>
              </Popconfirm>
            )}
            <Popconfirm
              title={t("admin.sales.deleteConfirm")}
              onConfirm={() => handleDelete(s.id)}
            >
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </Space>
        );
      },
    },
  ];

  return (
    <>
      <Flex justify="space-between" align="center" className={styles.header}>
        <Title level={2} className={styles.title}>
          {t("admin.sales.title")}
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate(ROUTES.ADMIN_SALE_NEW)}
        >
          {t("admin.sales.create")}
        </Button>
      </Flex>
      <Flex vertical gap="middle">
        <Table<Sale>
          rowKey="id"
          dataSource={sales}
          columns={columns}
          loading={loading}
          pagination={false}
          locale={{ emptyText: t("admin.sales.empty") }}
        />
      </Flex>
    </>
  );
};

export default AdminSalesListPage;
