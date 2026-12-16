import { http } from "src/api/http";
import type { BannerContent, BannerTarget } from "src/types/banner";

const ADMIN_BANNER_CONTENT_PATH = "/v1/admin/banner-content";
const ADMIN_BANNER_CONTENT_MOBILE_PATH = "/v1/admin/banner-content/mobile";

export const adminBannerContentApi = {
  /** POST multipart/form-data with field `file` (image or video) and `target` (desktop | mobile). */
  upload: (file: File, target: BannerTarget = "desktop"): Promise<BannerContent> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("target", target);
    return http<BannerContent>(ADMIN_BANNER_CONTENT_PATH, {
      method: "POST",
      body: formData,
    });
  },

  /** DELETE — remove the mobile banner; the site then shows the desktop banner on all screens. */
  removeMobile: (): Promise<BannerContent> =>
    http<BannerContent>(ADMIN_BANNER_CONTENT_MOBILE_PATH, { method: "DELETE" }),
};
