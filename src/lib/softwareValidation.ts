import type { AppLanguage } from '../store/languageStore';
import type {
  ProductCategory,
  ProductDeviceType,
  ProductPlatform,
  ProductStatus,
} from '../types/product';

/**
 * Constants synchronized verbatim with firebase-blueprint.json and firestore.rules.
 */
export const SOFTWARE_CONSTRAINTS = {
  ID_MAX: 128,
  SLUG_MIN: 2,
  SLUG_MAX: 80,
  SLUG_PATTERN: /^[a-z0-9_\-]+$/,
  NAME_MIN: 2,
  NAME_MAX: 80,
  TAGLINE_MAX: 140,
  DESCRIPTION_MAX: 2000,
  PRICE_MIN: 0,
  PRICE_MAX: 99999,
  VERSION_MIN: 1,
  VERSION_MAX: 32,
  FILE_SIZE_MIN: 1,
  FILE_SIZE_MAX: 40,
  FILE_SIZE_BYTES_MAX: 1073741824,
  PACKAGE_URL_MAX: 500,
  PACKAGE_FILENAME_MAX: 200,
  SHA256_MAX: 64,
  SHA256_PATTERN: /^([a-f0-9]{64})?$/,
  ICON_MAX: 500,
  SCREENSHOTS_MAX: 5,
  SCREENSHOT_URL_MAX: 500,
  REQUIREMENTS_MAX: 12,
  REQUIREMENT_LEN_MAX: 240,
  FEATURES_MAX: 6,
  FEATURE_LEN_MAX: 40,
  CHANGELOG_NOTES_MAX: 15,
  CHANGELOG_NOTE_LEN_MAX: 300,
  PLATFORMS_MAX: 6,
  ALLOWED_CATEGORIES: ['software', 'utilities', 'tools', 'games'] as readonly ProductCategory[],
  RELEASE_DATE_MAX: 40,
} as const;

export const ALLOWED_PLATFORMS: readonly ProductPlatform[] = [
  'Windows',
  'macOS',
  'Linux',
  'iOS',
  'Android',
  'Web',
];

export const DESKTOP_PLATFORMS: readonly ProductPlatform[] = [
  'Windows',
  'macOS',
  'Linux',
];

export const MOBILE_PLATFORMS: readonly ProductPlatform[] = ['iOS', 'Android'];

export const WEB_PLATFORMS: readonly ProductPlatform[] = ['Web'];

export const PRESET_ICON_IDS = [
  'default',
  'photopro',
  'videocut',
  'kh-office-editor',
  'shield',
  'codelab',
  'beatmaker',
  'cleaner',
  'snapcam',
  'khmernote',
  'paytrack',
  'fitpulse',
  'learnkh',
  'skycast',
  'safevault',
] as const;

export interface SoftwareFormInput {
  name: string;
  tagline: string;
  taglineEn: string;
  description: string;
  descriptionEn: string;
  category: ProductCategory;
  deviceType: ProductDeviceType;
  platforms: ProductPlatform[];
  price: number;
  version: string;
  fileSize: string;
  fileSizeBytes: number;
  packageUrl: string;
  packageFileName: string;
  sha256: string;
  icon: string;
  screenshots: string[];
  requirements: string[];
  features: string[];
  changelogVersion: string;
  changelogDate: string;
  changelogNotes: string[];
  releaseDate: string;
  status: ProductStatus;
}

export interface SoftwareValidationErrors {
  name?: string;
  platforms?: string;
  price?: string;
  version?: string;
  packageUrl?: string;
  sha256?: string;
  icon?: string;
  screenshots?: string;
  requirements?: string;
  changelogNotes?: string;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIdx = 0;
  while (value >= 1024 && unitIdx < units.length - 1) {
    value /= 1024;
    unitIdx += 1;
  }
  const decimals = unitIdx === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(decimals)} ${units[unitIdx]}`;
}

export function isUploadedAssetUrl(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith('/api/uploads/') || trimmed.startsWith('https://');
}

export function sanitizeAssetUrl(value: string, maxLen: number): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/api/uploads/') ||
    trimmed.startsWith('https://') ||
    /^[a-zA-Z0-9_\-]+$/.test(trimmed)
  ) {
    return trimmed.slice(0, maxLen);
  }
  return '';
}

export function buildSafeSlug(name: string): string {
  const ascii = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

  if (ascii.length >= SOFTWARE_CONSTRAINTS.SLUG_MIN) {
    return ascii;
  }
  return `app-${Date.now().toString(36)}`;
}

export function buildSafeSoftwareId(name: string): string {
  const base = buildSafeSlug(name).slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}

export function getDefaultReleaseDate(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function sanitizeSoftwareInput(
  input: SoftwareFormInput
): SoftwareFormInput {
  const cleanPlatforms = Array.from(
    new Set(input.platforms.filter((p) => ALLOWED_PLATFORMS.includes(p)))
  ).slice(0, SOFTWARE_CONSTRAINTS.PLATFORMS_MAX);

  const hasOnlyMobile =
    cleanPlatforms.length > 0 &&
    cleanPlatforms.every((p) => p === 'iOS' || p === 'Android');
  const inferredDeviceType: ProductDeviceType = hasOnlyMobile
    ? 'mobile'
    : input.deviceType === 'mobile' &&
        !cleanPlatforms.some(
          (p) => p === 'Windows' || p === 'macOS' || p === 'Linux' || p === 'Web'
        )
      ? 'mobile'
      : 'desktop';

  const rawPrice = Number.isFinite(input.price) ? Math.max(0, input.price) : 0;
  const cleanPrice = Math.min(
    SOFTWARE_CONSTRAINTS.PRICE_MAX,
    Math.round(rawPrice * 100) / 100
  );

  const cleanVersion =
    input.version.trim().slice(0, SOFTWARE_CONSTRAINTS.VERSION_MAX) || '1.0.0';
  const cleanReleaseDate =
    input.releaseDate.trim().slice(0, SOFTWARE_CONSTRAINTS.RELEASE_DATE_MAX) ||
    getDefaultReleaseDate();

  const cleanTagline = input.tagline
    .trim()
    .slice(0, SOFTWARE_CONSTRAINTS.TAGLINE_MAX);
  const cleanTaglineEn = (input.taglineEn.trim() || cleanTagline).slice(
    0,
    SOFTWARE_CONSTRAINTS.TAGLINE_MAX
  );

  const cleanDesc = input.description
    .trim()
    .slice(0, SOFTWARE_CONSTRAINTS.DESCRIPTION_MAX);
  const cleanDescEn = (input.descriptionEn.trim() || cleanDesc).slice(
    0,
    SOFTWARE_CONSTRAINTS.DESCRIPTION_MAX
  );

  const cleanFileSizeBytes = Number.isFinite(input.fileSizeBytes)
    ? Math.max(
        0,
        Math.min(
          SOFTWARE_CONSTRAINTS.FILE_SIZE_BYTES_MAX,
          Math.floor(input.fileSizeBytes)
        )
      )
    : 0;

  const cleanFileSize = (
    input.fileSize.trim() ||
    (cleanFileSizeBytes > 0 ? formatBytes(cleanFileSizeBytes) : '—')
  ).slice(0, SOFTWARE_CONSTRAINTS.FILE_SIZE_MAX);

  const cleanScreenshots = input.screenshots
    .map((s) => sanitizeAssetUrl(s, SOFTWARE_CONSTRAINTS.SCREENSHOT_URL_MAX))
    .filter(Boolean)
    .slice(0, SOFTWARE_CONSTRAINTS.SCREENSHOTS_MAX);

  const cleanRequirements = input.requirements
    .map((r) => r.trim().slice(0, SOFTWARE_CONSTRAINTS.REQUIREMENT_LEN_MAX))
    .filter(Boolean)
    .slice(0, SOFTWARE_CONSTRAINTS.REQUIREMENTS_MAX);

  const cleanFeatures = input.features
    .map((f) => f.trim().slice(0, SOFTWARE_CONSTRAINTS.FEATURE_LEN_MAX))
    .filter(Boolean)
    .slice(0, SOFTWARE_CONSTRAINTS.FEATURES_MAX);

  const cleanChangelogNotes = input.changelogNotes
    .map((n) => n.trim().slice(0, SOFTWARE_CONSTRAINTS.CHANGELOG_NOTE_LEN_MAX))
    .filter(Boolean)
    .slice(0, SOFTWARE_CONSTRAINTS.CHANGELOG_NOTES_MAX);

  const cleanIcon =
    sanitizeAssetUrl(input.icon, SOFTWARE_CONSTRAINTS.ICON_MAX) || 'default';

  return {
    name: input.name.trim().slice(0, SOFTWARE_CONSTRAINTS.NAME_MAX),
    tagline: cleanTagline,
    taglineEn: cleanTaglineEn,
    description: cleanDesc,
    descriptionEn: cleanDescEn,
    category: SOFTWARE_CONSTRAINTS.ALLOWED_CATEGORIES.includes(input.category)
      ? input.category
      : 'software',
    deviceType: inferredDeviceType,
    platforms: cleanPlatforms,
    price: cleanPrice,
    version: cleanVersion,
    fileSize: cleanFileSize,
    fileSizeBytes: cleanFileSizeBytes,
    packageUrl: sanitizeAssetUrl(
      input.packageUrl,
      SOFTWARE_CONSTRAINTS.PACKAGE_URL_MAX
    ),
    packageFileName: input.packageFileName
      .trim()
      .slice(0, SOFTWARE_CONSTRAINTS.PACKAGE_FILENAME_MAX),
    sha256: (() => {
      const normalized = (input.sha256 || '').trim().toLowerCase();
      return SOFTWARE_CONSTRAINTS.SHA256_PATTERN.test(normalized)
        ? normalized
        : '';
    })(),
    icon: cleanIcon,
    screenshots: cleanScreenshots,
    requirements: cleanRequirements,
    features: cleanFeatures,
    changelogVersion: (input.changelogVersion.trim() || cleanVersion).slice(
      0,
      SOFTWARE_CONSTRAINTS.VERSION_MAX
    ),
    changelogDate: (input.changelogDate.trim() || cleanReleaseDate).slice(
      0,
      SOFTWARE_CONSTRAINTS.RELEASE_DATE_MAX
    ),
    changelogNotes: cleanChangelogNotes,
    releaseDate: cleanReleaseDate,
    status: ['available', 'coming-soon', 'draft'].includes(input.status)
      ? input.status
      : 'available',
  };
}

export function validateSoftwareInput(
  input: SoftwareFormInput,
  lang: AppLanguage
): SoftwareValidationErrors {
  const errors: SoftwareValidationErrors = {};
  const isKm = lang === 'km';
  const name = input.name.trim();

  if (
    name.length < SOFTWARE_CONSTRAINTS.NAME_MIN ||
    name.length > SOFTWARE_CONSTRAINTS.NAME_MAX
  ) {
    errors.name = isKm
      ? 'ឈ្មោះកម្មវិធីត្រូវមានចាប់ពី ២ ដល់ ៨០ តួអក្សរ។'
      : 'Software name must be between 2 and 80 characters.';
  }

  if (input.platforms.length === 0) {
    errors.platforms = isKm
      ? 'សូមជ្រើសរើសប្រព័ន្ធប្រតិបត្តិការយ៉ាងតិច ១ (Windows ឬ macOS)។'
      : 'Please select at least one platform (Windows or macOS).';
  }

  if (
    !Number.isFinite(input.price) ||
    input.price < SOFTWARE_CONSTRAINTS.PRICE_MIN ||
    input.price > SOFTWARE_CONSTRAINTS.PRICE_MAX
  ) {
    errors.price = isKm
      ? 'តម្លៃត្រូវតែជាលេខចាប់ពី 0 ឡើងទៅ។'
      : 'Price must be 0 or greater.';
  }

  if (!input.version.trim()) {
    errors.version = isKm
      ? 'សូមបញ្ចូលលេខកំណែកម្មវិធី (ឧ. 1.0.0)។'
      : 'Please enter a version number (e.g. 1.0.0).';
  }

  if (input.screenshots.length > SOFTWARE_CONSTRAINTS.SCREENSHOTS_MAX) {
    errors.screenshots = isKm
      ? 'រូបភាពបង្ហាញកម្មវិធីអាចដាក់បានច្រើនបំផុត ៥ សន្លឹក។'
      : 'You can upload up to 5 screenshots.';
  }

  const trimmedSha = (input.sha256 || '').trim().toLowerCase();
  if (trimmedSha && !SOFTWARE_CONSTRAINTS.SHA256_PATTERN.test(trimmedSha)) {
    errors.sha256 = isKm
      ? 'SHA-256 ត្រូវមាន ៦៤ តួអក្សរ hex (0-9, a-f)។'
      : 'SHA-256 must be 64 lowercase hex characters.';
  }

  return errors;
}
