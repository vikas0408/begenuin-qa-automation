import { test, expect } from '../../src/fixtures/brand-fixture';
import { getActiveBrands } from '../../src/config/brand-loader';
import { HomePage } from '../../src/pages/home-page';

/**
 * Negative-path login checks. These do NOT submit real credentials —
 * they verify form-level validation only, to keep server load minimal.
 */
for (const brand of getActiveBrands()) {
  test.describe(`Login validation [${brand.name}]`, () => {
    test.skip(!brand.features.login.enabled, 'Login disabled for brand');

    test('login form rejects obviously invalid email', async ({ page }) => {
      const home = new HomePage(page, brand);
      await home.open();
      const loginBtn = home.loginButton();
      if (!loginBtn) test.skip(true, 'Login locator unresolved');
      await loginBtn!.click();

      const emailInput = page.locator(
        'input[type="email"], input[name*="email" i], input[id*="email" i]'
      ).first();

      const visible = await emailInput.isVisible().catch(() => false);
      test.skip(!visible, 'No email input surfaced (likely SSO-only flow)');

      await emailInput.fill('not-an-email');
      await emailInput.blur();

      // HTML5 validity check — no submission, no server hit
      const isInvalid = await emailInput.evaluate(
        (el: HTMLInputElement) => !el.checkValidity()
      );
      expect(isInvalid, 'Browser-native email validation should fail').toBe(true);
    });
  });
}
