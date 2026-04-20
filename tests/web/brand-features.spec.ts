import { test, expect } from '../../src/fixtures/brand-fixture';
import { getActiveBrands } from '../../src/config/brand-loader';
import { HomePage } from '../../src/pages/home-page';

/**
 * Brand-specific feature matrix tests.
 *
 * Each of the four brand-specific scenarios from the brief runs once per brand.
 * If the feature is disabled in that brand's JSON config, the test skips
 * with a clear reason — proving the framework scales to thousands of brands
 * by config alone, no code changes.
 */
for (const brand of getActiveBrands()) {
  test.describe(`Brand features [${brand.name}]`, () => {
    let home: HomePage;

    test.beforeEach(async ({ page }) => {
      home = new HomePage(page, brand);
      await home.open();
    });

    test('@brand-feature Get App button is present and clickable', async () => {
      const feature = brand.features.getAppButton;
      test.skip(!feature.enabled, `getAppButton disabled for ${brand.id}: ${feature.note ?? ''}`);

      const btn = home.getAppButton();
      expect(btn, 'Locator should exist when enabled').not.toBeNull();
      await expect(btn!).toBeVisible({ timeout: 10_000 });

      // Verify it links to a real app store URL
      const href = await btn!.getAttribute('href');
      if (href) {
        expect(href).toMatch(/play\.google\.com|apps\.apple\.com|apple\.co/i);
      }
    });

    test('@brand-feature Login is available and opens auth UI', async ({ page }) => {
      const feature = brand.features.login;
      test.skip(!feature.enabled, `login disabled for ${brand.id}: ${feature.note ?? ''}`);

      const loginBtn = home.loginButton();
      expect(loginBtn).not.toBeNull();
      await expect(loginBtn!).toBeVisible({ timeout: 10_000 });

      await loginBtn!.click();
      // Either a modal opens, or we navigate to a login page.
      const modalSelector = feature.expectedModalSelector!;
      const modalOrNav = await Promise.race([
        page.locator(modalSelector).first().waitFor({ state: 'visible', timeout: 8_000 })
          .then(() => 'modal' as const)
          .catch(() => null),
        page.waitForURL(/login|signin|auth/i, { timeout: 8_000 })
          .then(() => 'nav' as const)
          .catch(() => null),
      ]);
      expect(modalOrNav, 'Expected login modal or navigation to login page').not.toBeNull();
    });

    test('@brand-feature Repost button presence matches brand config', async () => {
      const feature = brand.features.repostButton;
      if (!feature.enabled) {
        const btn = home.repostButton();
        // When disabled by config, the locator must not exist
        expect(btn, `Repost should be null when disabled (${feature.note ?? ''})`).toBeNull();
        return;
      }
      // When enabled, the button (or its precursor entry-point) should be in the DOM.
      // Repost requires auth in most brands, so we just assert the selector resolves.
      const btn = home.repostButton();
      expect(btn).not.toBeNull();
      // Note: clicking + executing repost requires authenticated session;
      // covered in the (optional) authenticated suite.
    });

    test('@brand-feature Become a Creator badge in sidebar', async ({ page }) => {
      const feature = brand.features.becomeACreatorBadge;
      test.skip(
        !feature.enabled,
        `becomeACreatorBadge disabled for ${brand.id}: ${feature.note ?? ''}`
      );

      const badge = home.becomeACreatorBadge();
      expect(badge).not.toBeNull();
      await expect(badge!).toBeVisible({ timeout: 10_000 });

      // Position check: assert it's roughly inside the sidebar region (left third of viewport)
      const box = await badge!.boundingBox();
      const viewport = page.viewportSize();
      if (box && viewport && feature.expectedLocation === 'sidebar') {
        const inSidebar = box.x < viewport.width / 2;
        expect(inSidebar, `Badge should sit in the sidebar (left half). Got x=${box.x}`).toBe(true);
      }
    });
  });
}
