import type { BannerMedia } from "src/components/Banner/utils";

export type AdminBannerSlotProps = {
  title: string;
  /** Short hint under the title (recommended size, fallback behaviour). */
  hint: string;
  /** Current banner for this slot, or null when none is set. */
  media: BannerMedia | null;
  loading: boolean;
  uploading: boolean;
  onUpload: (file: File) => Promise<void>;
  /** When set, shows a Remove button while media exists. */
  onRemove?: () => Promise<void>;
  removing?: boolean;
  /** Preview frame shape. */
  variant: "desktop" | "mobile";
};
