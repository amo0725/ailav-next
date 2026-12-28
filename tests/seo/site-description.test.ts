import { describe, expect, it } from 'vitest';
import { DEFAULT_SITE_DESCRIPTION, LEGACY_SITE_DESCRIPTION, withCurrentDescription } from '@/lib/seo/site-description';
import { SiteSchema } from '@/lib/content/schema';
import { SEED_CONTENT } from '@/lib/content/seed';

const withDescription = (description: string) => ({
  ...SEED_CONTENT,
  site: { ...SEED_CONTENT.site, description },
});

describe('withCurrentDescription', () => {
  it('uses what the shop wrote', () => {
    const content = withDescription('店家自己寫的描述');
    expect(withCurrentDescription(content)).toBe(content);
  });

  it('replaces only the untouched original default', () => {
    const before = withDescription(LEGACY_SITE_DESCRIPTION);
    const after = withCurrentDescription(before);
    expect(after.site.description).toBe(DEFAULT_SITE_DESCRIPTION);
    expect({ ...after, site: { ...after.site, description: '' } }).toEqual({
      ...before,
      site: { ...before.site, description: '' },
    });
    expect(before.site.description).toBe(LEGACY_SITE_DESCRIPTION);
  });

  it('has a default that the admin can save', () => {
    expect(SEED_CONTENT.site.description).toBe(DEFAULT_SITE_DESCRIPTION);
    expect(SiteSchema.safeParse(SEED_CONTENT.site).success).toBe(true);
  });
});
