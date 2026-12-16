import type { BannerContent } from "src/types/banner";

export type BannerMedia = { url: string; isVideo: boolean };

/**
 * Picks the banner to show: the mobile one on small screens when uploaded,
 * otherwise the desktop one. Returns null when neither has a URL.
 */
export const pickBannerMedia = (
  content: BannerContent | null,
  isMobileViewport: boolean,
): BannerMedia | null => {
  if (!content) return null;
  const mobileUrl = content.mobileUrl?.trim();
  if (isMobileViewport && mobileUrl) {
    return { url: mobileUrl, isVideo: content.mobileIsVideo === true };
  }
  const url = content.url?.trim();
  return url ? { url, isVideo: content.isVideo } : null;
};
