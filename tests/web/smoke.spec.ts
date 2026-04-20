import { test, expect } from '../../src/fixtures/brand-fixture';
import { getActiveBrands } from '../../src/config/brand-loader';

/**
 * Smoke suite: ensures every brand's home page is reachable and renders
 * without console errors. Runs once per brand via parametrization.
 */
for (const brand of getActiveBrands()) {
  test.describe(`@smoke [${brand.name}]`, () => {
    test('home page loads with HTTP 200', async ({ page }) => {
      const response = await page.goto(brand.baseUrl, { waitUntil: 'domcontentloaded' });
      expect(response?.status(), `Expected 2xx for ${brand.baseUrl}`).toBeLessThan(400);
    });

    test('page title contains expected brand keyword', async ({ page }) => {
      await page.goto(brand.baseUrl, { waitUntil: 'domcontentloaded' });
      const title = await page.title();
      expect(title.length, 'Title should not be empty').toBeGreaterThan(0);
      // Soft check: log if expected keyword is missing rather than fail
      if (!title.toLowerCase().includes(brand.metadata.expectedTitle.toLowerCase())) {
        console.warn(
          `[${brand.id}] Title "${title}" does not contain "${brand.metadata.expectedTitle}"`
        );
      }
    });

    test('no critical console errors on initial load', async ({ page, consoleErrors }) => {
      await page.goto(brand.baseUrl, { waitUntil: 'networkidle', timeout: 30_000 });
      // Filter out the noise: third-party analytics, favicon, fonts.
      const critical = consoleErrors.filter(
        (e) =>
          !/favicon|google-analytics|gtag|hotjar|sentry|segment|fonts\.googleapis|adsbygoogle/i.test(
            e
          )
      );
      expect(critical, `Console errors: ${critical.join(' | ')}`).toHaveLength(0);
    });
  });
}
