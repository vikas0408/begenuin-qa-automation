import { test, expect } from '@playwright/test';
import { getActiveBrands } from '../../src/config/brand-loader';

/**
 * API tests using Playwright's built-in request fixture.
 * Mirrors what's in the Postman collection so we have a single source of truth.
 *
 * Conservative: only public/unauthenticated GETs, no mutations, no load tests.
 */
for (const brand of getActiveBrands()) {
  test.describe(`@api [${brand.name}]`, () => {
    for (const endpoint of brand.api.publicEndpoints) {
      test(`${endpoint.method} ${endpoint.path} returns expected status`, async ({
        request,
      }) => {
        const url = `${brand.api.baseUrl}${endpoint.path}`;
        const start = Date.now();
        const response = await request.fetch(url, { method: endpoint.method });
        const elapsedMs = Date.now() - start;

        expect(response.status()).toBe(endpoint.expectedStatus);
        expect(elapsedMs, 'Response should be under 3s').toBeLessThan(3_000);

        // Soft schema check: parse JSON if content-type says so
        const ct = response.headers()['content-type'] ?? '';
        if (ct.includes('application/json')) {
          const body = await response.json().catch(() => null);
          expect(body, 'JSON response should parse').not.toBeNull();
        }
      });
    }

    test('CORS headers are present on public endpoints', async ({ request }) => {
      if (brand.api.publicEndpoints.length === 0) test.skip();
      const url = `${brand.api.baseUrl}${brand.api.publicEndpoints[0].path}`;
      const response = await request.fetch(url, {
        method: 'GET',
        headers: { Origin: brand.baseUrl },
      });
      const headers = response.headers();
      // Either CORS is open or it's intentionally locked — assert it's defined
      expect(
        headers['access-control-allow-origin'] !== undefined ||
          headers['access-control-allow-credentials'] !== undefined,
        'Some CORS policy header should be set'
      ).toBeTruthy();
    });
  });
}
