export type ProductCategory = 'software' | 'utilities' | 'tools' | 'games';
export type ProductPlatform =
  | 'Windows'
  | 'macOS'
  | 'Linux'
  | 'iOS'
  | 'Android'
  | 'Web';
export type ProductDeviceType = 'desktop' | 'mobile';
export type ProductStatus = 'available' | 'coming-soon' | 'draft';

export interface ProductChangelogEntry {
  version: string;
  date: string;
  channel?: 'stable' | 'beta';
  changes: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Short Khmer tagline displayed beneath app title & in right panel */
  tagline: string;
  /** Short English tagline used when language is switched to EN */
  taglineEn: string;
  description: string;
  descriptionEn: string;
  category: ProductCategory;
  deviceType: ProductDeviceType;
  price: number | null;
  currency: 'USD';
  version: string;
  platforms: ProductPlatform[];
  icon: string;
  /** Two-stop gradient colors [startHex, endHex] for dynamic blobs, orbital rings & button glow */
  colors: [string, string];
  /** Feature highlights displayed in the right panel */
  features: string[];
  screenshots: string[];
  requirements: string[];
  isFree: boolean;
  isFeatured: boolean;
  status: ProductStatus;
  fileSize?: string;
  fileSizeBytes?: number;
  hasPackage?: boolean;
  packageFileName?: string;
  sha256?: string;
  downloadCount?: number;
  releaseDate?: string;
  changelog?: ProductChangelogEntry[];
  source?: 'cloud' | 'starter';
}

export interface CategoryInfo {
  id: ProductCategory;
  label: string;
}
