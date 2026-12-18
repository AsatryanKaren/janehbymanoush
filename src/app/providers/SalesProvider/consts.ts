/** How often running sales are re-checked (start/end without a page reload). */
export const SALES_REFRESH_MS = 5 * 60_000;

/** Small wait after a sale's end time before reloading, so the server agrees it has ended. */
export const SALE_END_GRACE_MS = 2_000;

/** Browsers can't wait longer than this in one timer (about 24.8 days). */
export const MAX_TIMER_MS = 2_147_483_647;
