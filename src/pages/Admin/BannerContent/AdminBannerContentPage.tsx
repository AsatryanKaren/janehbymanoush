import { useState, useEffect, useCallback } from "react";
import { Flex, App, Button } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { adminBannerContentApi } from "src/api/adminBannerContent";
import { getBannerContent } from "src/api/bannerContent";
import type { BannerContent, BannerTarget } from "src/types/banner";
import AdminBannerSlot from "src/components/AdminBannerSlot";
import styles from "./styles.module.css";

const AdminBannerContentPage: React.FC = () => {
  const { message } = App.useApp();
  const [live, setLive] = useState<BannerContent | null>(null);
  const [liveLoading, setLiveLoading] = useState(true);
  const [uploadingTarget, setUploadingTarget] = useState<BannerTarget | null>(null);
  const [removingMobile, setRemovingMobile] = useState(false);

  const refreshLive = useCallback(() => {
    setLiveLoading(true);
    return getBannerContent()
      .then((res) => setLive(res ?? null))
      .catch(() => setLive(null))
      .finally(() => {
        setLiveLoading(false);
      });
  }, []);

  useEffect(() => {
    void refreshLive();
  }, [refreshLive]);

  const upload = (target: BannerTarget) => (file: File) => {
    setUploadingTarget(target);
    return adminBannerContentApi
      .upload(file, target)
      .then((res) => {
        setLive(res);
        void message.success(
          target === "mobile" ? "Mobile banner uploaded" : "Banner media uploaded",
        );
      })
      .catch((err: unknown) => {
        void message.error("Upload failed");
        throw err;
      })
      .finally(() => {
        setUploadingTarget(null);
      });
  };

  const removeMobile = () => {
    setRemovingMobile(true);
    return adminBannerContentApi
      .removeMobile()
      .then((res) => {
        setLive(res);
        void message.success("Mobile banner removed");
      })
      .catch(() => {
        void message.error("Could not remove mobile banner");
      })
      .finally(() => {
        setRemovingMobile(false);
      });
  };

  const desktopUrl = live?.url?.trim();
  const mobileUrl = live?.mobileUrl?.trim();

  return (
    <Flex vertical gap="large" className={styles.root}>
      <Flex>
        <Button
          type="text"
          icon={<ReloadOutlined />}
          loading={liveLoading}
          onClick={() => void refreshLive()}
        >
          Refresh
        </Button>
      </Flex>

      <AdminBannerSlot
        title="Desktop banner"
        hint="Shown on computers and tablets. Wide image or video works best, e.g. 1920×820."
        variant="desktop"
        media={desktopUrl ? { url: desktopUrl, isVideo: live?.isVideo === true } : null}
        loading={liveLoading}
        uploading={uploadingTarget === "desktop"}
        onUpload={upload("desktop")}
      />

      <AdminBannerSlot
        title="Mobile banner (optional)"
        hint="Shown on phones (768px wide and below). Tall image or video works best, e.g. 1080×1350. If empty, phones show the desktop banner."
        variant="mobile"
        media={
          mobileUrl ? { url: mobileUrl, isVideo: live?.mobileIsVideo === true } : null
        }
        loading={liveLoading}
        uploading={uploadingTarget === "mobile"}
        onUpload={upload("mobile")}
        onRemove={removeMobile}
        removing={removingMobile}
      />
    </Flex>
  );
};

export default AdminBannerContentPage;
