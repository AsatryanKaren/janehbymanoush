import {
  Typography,
  Flex,
  Upload,
  Card,
  Tag,
  Button,
  Skeleton,
  Popconfirm,
  type UploadProps,
} from "antd";
import { UploadOutlined, DeleteOutlined } from "@ant-design/icons";
import BannerContentMedia from "src/components/BannerContentMedia";
import type { AdminBannerSlotProps } from "./types";
import styles from "./styles.module.css";

const { Text } = Typography;

const AdminBannerSlot: React.FC<AdminBannerSlotProps> = ({
  title,
  hint,
  media,
  loading,
  uploading,
  onUpload,
  onRemove,
  removing = false,
  variant,
}) => {
  const customRequest: UploadProps["customRequest"] = (options) => {
    const { file, onSuccess, onError } = options;
    const raw = file as File | { originFileObj?: File };
    const blob =
      raw instanceof File
        ? raw
        : raw.originFileObj instanceof File
          ? raw.originFileObj
          : null;
    if (!blob) {
      onError?.(new Error("Invalid file"));
      return;
    }
    onUpload(blob)
      .then(() => onSuccess?.(null))
      .catch(() => onError?.(new Error("Upload failed")));
  };

  const frameClass = `${styles.previewFrame} ${
    variant === "mobile" ? styles.previewMobile : styles.previewDesktop
  }`;

  return (
    <Card size="small" title={title}>
      <Flex vertical gap="middle">
        <Text type="secondary">{hint}</Text>
        {loading ? (
          <Skeleton active paragraph={{ rows: 2 }} />
        ) : media ? (
          <Flex vertical gap="small">
            <Flex align="center" gap="small" wrap="wrap">
              <Tag color={media.isVideo ? "blue" : "green"}>
                {media.isVideo ? "Video" : "Image"}
              </Tag>
            </Flex>
            <div className={frameClass}>
              <BannerContentMedia
                url={media.url}
                isVideo={media.isVideo}
                showVideoControls
                fit={variant === "mobile" ? "cover" : "contain"}
              />
            </div>
            <Text
              copyable={{ text: media.url, tooltips: ["Copy URL", "Copied"] }}
              className={styles.urlLink}
            >
              Copy public banner URL
            </Text>
          </Flex>
        ) : (
          <Text type="secondary">Nothing uploaded yet.</Text>
        )}
        <Flex gap="small" wrap="wrap">
          <Upload
            accept="image/*,video/*"
            maxCount={1}
            showUploadList={false}
            customRequest={customRequest}
            disabled={uploading || removing}
          >
            <Button icon={<UploadOutlined />} loading={uploading}>
              {media ? "Replace image or video" : "Select image or video"}
            </Button>
          </Upload>
          {onRemove && media && (
            <Popconfirm
              title="Remove this banner?"
              okText="Remove"
              okButtonProps={{ danger: true }}
              onConfirm={() => onRemove()}
            >
              <Button
                danger
                icon={<DeleteOutlined />}
                loading={removing}
                disabled={uploading}
              >
                Remove
              </Button>
            </Popconfirm>
          )}
        </Flex>
      </Flex>
    </Card>
  );
};

export default AdminBannerSlot;
