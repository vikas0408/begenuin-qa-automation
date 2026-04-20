import { BasePage } from './base-page';

export class HomePage extends BasePage {
  async open() {
    await this.goto('/');
  }

  getAppButton() {
    return this.featureLocator('getAppButton');
  }

  loginButton() {
    return this.featureLocator('login');
  }

  repostButton() {
    return this.featureLocator('repostButton');
  }

  becomeACreatorBadge() {
    return this.featureLocator('becomeACreatorBadge');
  }

  async openLoginModal() {
    const btn = this.loginButton();
    if (!btn) throw new Error('Login disabled for this brand');
    await btn.click();
  }
}
