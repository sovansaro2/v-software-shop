import type { AppLanguage } from '../../store/languageStore';
import type { SoftwareDocument } from '../../services/softwareService';
import {
  SOFTWARE_CONSTRAINTS,
  getDefaultReleaseDate,
  isUploadedAssetUrl,
  validateSoftwareInput,
  type SoftwareFormInput,
  type SoftwareValidationErrors,
} from '../../lib/softwareValidation';

export type StudioSectionId =
  | 'general'
  | 'pricing'
  | 'installer'
  | 'gallery'
  | 'requirements'
  | 'changelog'
  | 'review';

export const STUDIO_SECTION_ORDER: readonly StudioSectionId[] = [
  'general',
  'pricing',
  'installer',
  'gallery',
  'requirements',
  'changelog',
  'review',
];

export type AssetUploadStatus = 'idle' | 'uploading' | 'confirmed' | 'error';

export interface AssetUploadState {
  status: AssetUploadStatus;
  progress: number;
  error: string | null;
  fileName?: string;
  lastFile?: File | null;
}

export interface StudioSectionStatus {
  id: StudioSectionId;
  completed: boolean;
  hasError: boolean;
  summary: string;
}

export interface StudioMissingItem {
  section: StudioSectionId;
  field: string;
  message: string;
}

export interface StudioReadiness {
  sections: Record<StudioSectionId, StudioSectionStatus>;
  validationErrors: SoftwareValidationErrors;
  missingRequired: StudioMissingItem[];
  completionPercent: number;
  completedCount: number;
  totalTrackableSections: number;
  canPublish: boolean;
}

export function createEmptyForm(): SoftwareFormInput {
  const today = getDefaultReleaseDate();
  return {
    name: '',
    tagline: '',
    taglineEn: '',
    description: '',
    descriptionEn: '',
    category: 'software',
    deviceType: 'desktop',
    platforms: ['Windows', 'macOS'],
    price: 0,
    version: '1.0.0',
    fileSize: '',
    fileSizeBytes: 0,
    packageUrl: '',
    packageFileName: '',
    sha256: '',
    icon: 'photopro',
    screenshots: [],
    requirements: [
      'Windows 10/11 (64-bit) or macOS 12+',
      '8 GB RAM & 500 MB free disk space',
    ],
    features: [],
    changelogVersion: '1.0.0',
    changelogDate: today,
    changelogNotes: ['Initial release'],
    releaseDate: today,
    status: 'available',
  };
}

export function docToFormInput(doc: SoftwareDocument): SoftwareFormInput {
  return {
    name: doc.name,
    tagline: doc.tagline,
    taglineEn: doc.taglineEn,
    description: doc.description,
    descriptionEn: doc.descriptionEn,
    category: doc.category,
    deviceType: doc.deviceType,
    platforms: [...doc.platforms],
    price: doc.price,
    version: doc.version,
    fileSize: doc.fileSize,
    fileSizeBytes: doc.fileSizeBytes,
    packageUrl: doc.packageUrl || '',
    packageFileName: doc.packageFileName,
    sha256: doc.sha256 || '',
    icon: doc.icon,
    screenshots: [...doc.screenshots],
    requirements: doc.requirements.length > 0 ? [...doc.requirements] : [''],
    features: [...doc.features],
    changelogVersion: doc.changelogVersion || doc.version,
    changelogDate: doc.changelogDate || doc.releaseDate,
    changelogNotes:
      doc.changelogNotes.length > 0 ? [...doc.changelogNotes] : [''],
    releaseDate: doc.releaseDate || getDefaultReleaseDate(),
    status: doc.status,
  };
}

export function serializeFormSnapshot(
  form: SoftwareFormInput,
  priceText: string
): string {
  return JSON.stringify({
    name: form.name,
    tagline: form.tagline,
    taglineEn: form.taglineEn,
    description: form.description,
    descriptionEn: form.descriptionEn,
    category: form.category,
    deviceType: form.deviceType,
    platforms: form.platforms,
    priceText,
    version: form.version,
    fileSize: form.fileSize,
    fileSizeBytes: form.fileSizeBytes,
    packageUrl: form.packageUrl,
    packageFileName: form.packageFileName,
    sha256: form.sha256,
    icon: form.icon,
    screenshots: form.screenshots,
    requirements: form.requirements,
    features: form.features,
    changelogVersion: form.changelogVersion,
    changelogDate: form.changelogDate,
    changelogNotes: form.changelogNotes,
    releaseDate: form.releaseDate,
    status: form.status,
  });
}

export function parsePriceValue(priceText: string): number {
  const trimmed = priceText.trim();
  if (!trimmed) return 0;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : -1;
}

export function computeStudioReadiness(
  form: SoftwareFormInput,
  priceText: string,
  lang: AppLanguage
): StudioReadiness {
  const parsedPrice = parsePriceValue(priceText);
  const candidate: SoftwareFormInput = {
    ...form,
    price: parsedPrice,
  };

  const validationErrors = validateSoftwareInput(candidate, lang);
  const missingRequired: StudioMissingItem[] = [];

  if (validationErrors.name) {
    missingRequired.push({
      section: 'general',
      field: 'name',
      message: validationErrors.name,
    });
  }
  if (validationErrors.platforms) {
    missingRequired.push({
      section: 'pricing',
      field: 'platforms',
      message: validationErrors.platforms,
    });
  }
  if (validationErrors.price) {
    missingRequired.push({
      section: 'pricing',
      field: 'price',
      message: validationErrors.price,
    });
  }
  if (validationErrors.version) {
    missingRequired.push({
      section: 'pricing',
      field: 'version',
      message: validationErrors.version,
    });
  }
  if (validationErrors.screenshots) {
    missingRequired.push({
      section: 'gallery',
      field: 'screenshots',
      message: validationErrors.screenshots,
    });
  }
  if (validationErrors.sha256) {
    missingRequired.push({
      section: 'installer',
      field: 'sha256',
      message: validationErrors.sha256,
    });
  }

  const nonEmptyReqs = form.requirements.filter((r) => r.trim().length > 0);
  const nonEmptyNotes = form.changelogNotes.filter((n) => n.trim().length > 0);

  const generalComplete =
    form.name.trim().length >= SOFTWARE_CONSTRAINTS.NAME_MIN &&
    Boolean(form.tagline.trim() || form.description.trim());
  const pricingComplete =
    form.platforms.length > 0 &&
    form.version.trim().length > 0 &&
    parsedPrice >= 0 &&
    parsedPrice <= SOFTWARE_CONSTRAINTS.PRICE_MAX;
  const installerComplete = Boolean(form.packageUrl);
  const galleryComplete = form.screenshots.length >= 1;
  const requirementsComplete = nonEmptyReqs.length > 0;
  const changelogComplete =
    nonEmptyNotes.length > 0 &&
    Boolean((form.changelogVersion || form.version).trim());

  const trackableFlags = [
    generalComplete,
    pricingComplete,
    installerComplete,
    galleryComplete,
    requirementsComplete,
    changelogComplete,
  ];
  const completedCount = trackableFlags.filter(Boolean).length;
  const totalTrackableSections = trackableFlags.length;
  const completionPercent = Math.round(
    (completedCount / totalTrackableSections) * 100
  );

  const canPublish = missingRequired.length === 0;

  const isKm = lang === 'km';
  const sections: Record<StudioSectionId, StudioSectionStatus> = {
    general: {
      id: 'general',
      completed: generalComplete && !validationErrors.name,
      hasError: Boolean(validationErrors.name),
      summary: form.name.trim()
        ? form.name.trim()
        : isUploadedAssetUrl(form.icon)
          ? isKm
            ? 'មានរូបតំណាង'
            : 'Icon uploaded'
          : '—',
    },
    pricing: {
      id: 'pricing',
      completed:
        pricingComplete &&
        !validationErrors.platforms &&
        !validationErrors.price &&
        !validationErrors.version,
      hasError: Boolean(
        validationErrors.platforms ||
          validationErrors.price ||
          validationErrors.version
      ),
      summary:
        parsedPrice === 0
          ? isKm
            ? 'ឥតគិតថ្លៃ'
            : 'Free'
          : parsedPrice > 0
            ? `$${parsedPrice}`
            : '—',
    },
    installer: {
      id: 'installer',
      completed: installerComplete && !validationErrors.sha256,
      hasError: Boolean(validationErrors.sha256),
      summary: form.fileSize || '—',
    },
    gallery: {
      id: 'gallery',
      completed: galleryComplete && !validationErrors.screenshots,
      hasError: Boolean(validationErrors.screenshots),
      summary: `${form.screenshots.length}/${SOFTWARE_CONSTRAINTS.SCREENSHOTS_MAX}`,
    },
    requirements: {
      id: 'requirements',
      completed: requirementsComplete,
      hasError: false,
      summary: `${nonEmptyReqs.length}`,
    },
    changelog: {
      id: 'changelog',
      completed: changelogComplete,
      hasError: false,
      summary: `v${form.changelogVersion || form.version || '1.0.0'}`,
    },
    review: {
      id: 'review',
      completed: canPublish && completedCount === totalTrackableSections,
      hasError: !canPublish,
      summary: `${completionPercent}%`,
    },
  };

  return {
    sections,
    validationErrors,
    missingRequired,
    completionPercent,
    completedCount,
    totalTrackableSections,
    canPublish,
  };
}
