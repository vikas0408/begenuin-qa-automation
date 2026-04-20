import { test, expect } from '../../src/fixtures/brand-fixture';
import { getActiveBrands } from '../../src/config/brand-loader';

/**
 * Cross-cutting UI/UX checks. Lightweight, non-disruptive — these run
 * against every brand and validate baseline UX hygiene.
 */
for (const brand of getActiveBrands()) {
  test.describe(`UI/UX [${brand.name}]`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(brand.baseUrl, { waitUntil: 'domcontentloaded' });
    });

    test('viewport is responsive on common breakpoints', async ({ page }) => {
      const breakpoints = [
        { width: 1440, height: 900, label: 'desktop' },
        { width: 768, height: 1024, label: 'tablet' },
        { width: 375, height: 812, label: 'mobile' },
      ];
      for (const bp of breakpoints) {
        await page.setViewportSize({ width: bp.width, height: bp.height });
        await page.waitForTimeout(500);
        const hasHorizontalScroll = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth
        );
        expect(
          hasHorizontalScroll,
          `${bp.label} (${bp.width}px) should not cause horizontal scrollbar`
        ).toBe(false);
      }
    });

    test('all images have alt text or are explicitly decorative', async ({ page }) => {
      const offenders = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        return imgs
          .filter((img) => !img.hasAttribute('alt') && img.getAttribute('role') !== 'presentation')
          .map((img) => img.src);
      });
      expect(offenders.slice(0, 5), `Images missing alt: ${offenders.length}`).toEqual([]);
    });

    test('page has a meaningful <h1>', async ({ page }) => {
      const h1Count = await page.locator('h1').count();
      expect(h1Count, 'There should be at least one <h1>').toBeGreaterThanOrEqual(1);
    });

    test('favicon is configured', async ({ page }) => {
      const favicon = await page
        .locator('link[rel*="icon"]')
        .first()
        .getAttribute('href');
      expect(favicon, 'Favicon link should exist in <head>').toBeTruthy();
    });
  });
}
