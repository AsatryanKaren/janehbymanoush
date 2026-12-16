/** GET /v1/banner-content and POST /v1/admin/banner-content response body */
export type BannerContent = {
  url: string;
  isVideo: boolean;
  /** Optional banner for small screens; null/absent when not set (use `url` everywhere). */
  mobileUrl?: string | null;
  mobileIsVideo?: boolean;
};

/** POST /v1/admin/banner-content — multipart `file` upload */
export type BannerContentUploadResponse = BannerContent;

/** Which banner an admin upload replaces (`target` form field). */
export type BannerTarget = "desktop" | "mobile";
