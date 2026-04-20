import { test as base, expect, Page } from '@playwright/test';
import type { BrandConfig } from '../config/brand-loader';
import { HomePage } from '../pages/home-page';

type Fixtures = {
  consoleErrors: string[];
  homePage: (brand: BrandConfig) => Promise<HomePage>;
};

/**
 * Extended test fixture:
 * - consoleErrors: array auto-populated with page errors during the test
 * - homePage: factory that builds a brand-aware HomePage
 */
export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));
    await use(errors);
  },

  homePage: async ({ page }, use) => {
    const factory = async (brand: BrandConfig) => new HomePage(page, brand);
    await use(factory);
  },
});

export { expect, Page };
