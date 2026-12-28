import type { Content } from '@/lib/content/types';

/** Shown in search results and link previews until the shop writes its own. */
export const DEFAULT_SITE_DESCRIPTION =
  "AILAV — 高雄三民區精緻餐廳，主廚廖冠宇（Ryo Liao）與黃恆毅（Henry Huang）以橫跨日、法、台的技術詮釋當代料理。品味套餐 NT$990／位、深夜 Wine Bar 單點。Pronounced as 'I Love'。";

/**
 * The first default text. The admin saved it to storage while the site
 * was still showing a hard-coded description, so nobody chose it.
 */
export const LEGACY_SITE_DESCRIPTION =
  "AILAV — Pronounced as 'I Love'. 候鳥的歸徑，跨越日、法、台的風味旅程。高雄精緻餐飲。";

/**
 * Swap the untouched first default for the current one, on read. The admin
 * and the site then show the same text, and stored content is not rewritten.
 */
export function withCurrentDescription(content: Content): Content {
  if (content.site.description !== LEGACY_SITE_DESCRIPTION) return content;
  return {
    ...content,
    site: { ...content.site, description: DEFAULT_SITE_DESCRIPTION },
  };
}
