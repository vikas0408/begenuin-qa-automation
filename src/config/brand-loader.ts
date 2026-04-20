import * as fs from 'fs';
import * as path from 'path';

export interface FeatureConfig {
  enabled: boolean;
  selector: string | null;
  expectedText?: string[];
  loginButtonSelector?: string;
  expectedModalSelector?: string;
  requiresAuth?: boolean;
  expectedLocation?: string;
  note?: string;
}

export interface BrandFeatures {
  getAppButton: FeatureConfig;
  login: FeatureConfig;
  repostButton: FeatureConfig;
  becomeACreatorBadge: FeatureConfig;
}

export interface ApiEndpoint {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  expectedStatus: number;
}

export interface BrandConfig {
  id: string;
  name: string;
  baseUrl: string;
  features: BrandFeatures;
  api: {
    baseUrl: string;
    publicEndpoints: ApiEndpoint[];
  };
  metadata: {
    category: string;
    expectedTitle: string;
  };
}

const BRANDS_DIR = path.join(__dirname, '..', '..', 'brands');

/**
 * Load a single brand config by ID.
 */
export function loadBrand(brandId: string): BrandConfig {
  const filePath = path.join(BRANDS_DIR, `${brandId}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Brand config not found: ${brandId} (looked in ${filePath})`);
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as BrandConfig;
}

/**
 * Load every brand config in /brands.
 * Use this for parametrized "run-this-test-for-every-brand" suites.
 */
export function loadAllBrands(): BrandConfig[] {
  if (!fs.existsSync(BRANDS_DIR)) return [];
  return fs
    .readdirSync(BRANDS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => loadBrand(f.replace('.json', '')));
}

/**
 * Honor the BRAND env var if set; otherwise return all brands.
 * This lets CI run a single brand fast, while local dev runs the full matrix.
 */
export function getActiveBrands(): BrandConfig[] {
  const filter = process.env.BRAND;
  if (filter) return [loadBrand(filter)];
  return loadAllBrands();
}
