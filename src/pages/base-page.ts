import { Page, expect, Locator } from '@playwright/test';
import type { BrandConfig } from '../config/brand-loader';

/**
 * Base Page Object. Brand-aware so every concrete page can ask the
 * brand config which features are present and which selectors to use.
 */
export class BasePage {
  constructor(
    public readonly page: Page,
    public readonly brand: BrandConfig
  ) {}

  async goto(path = '/') {
    const url = new URL(path, this.brand.baseUrl).toString();
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getConsoleErrors(): Promise<string[]> {
    // Caller attaches listener before navigation; this is a placeholder
    // for fixture-collected errors.
    return [];
  }

  /**
   * Resolve a feature's locator, returning null if the feature is disabled
   * for this brand.
   */
  featureLocator(featureKey: keyof BrandConfig['features']): Locator | null {
    const feature = this.brand.features[featureKey];
    if (!feature.enabled || !feature.selector) return null;
    return this.page.locator(feature.selector).first();
  }

  async assertFeatureVisible(featureKey: keyof BrandConfig['features']) {
    const loc = this.featureLocator(featureKey);
    if (!loc) {
      throw new Error(
        `Feature "${featureKey}" is disabled for brand "${this.brand.id}". ` +
          `Use test.skip() before calling this assertion.`
      );
    }
    await expect(loc).toBeVisible({ timeout: 10_000 });
  }
}
