import type { AppLanguage } from '../store/languageStore';

/**
 * Constants and patterns synchronized verbatim with firebase-blueprint.json and firestore.rules.
 */
export const ACCOUNT_CONSTRAINTS = {
  UID_MIN: 1,
  UID_MAX: 128,
  UID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  DISPLAY_NAME_MIN: 2,
  DISPLAY_NAME_MAX: 80,
  USERNAME_MIN: 3,
  USERNAME_MAX: 24,
  USERNAME_PATTERN: /^[a-z0-9_\-]+$/,
  PHOTO_URL_MAX: 500,
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_MAX: 24,
  PHONE_PATTERN: /^[0-9+\-() ]*$/,
  ORG_MAX: 80,
  BIO_MAX: 160,
} as const;

export const PREFERRED_PLATFORMS = [
  'all',
  'macOS',
  'Windows',
  'iOS',
  'Android',
] as const;

export type PreferredPlatform = (typeof PREFERRED_PLATFORMS)[number];

export interface RegistrationFormInput {
  displayName: string;
  username: string;
  preferredPlatform: PreferredPlatform;
  preferredLanguage: AppLanguage;
  phone: string;
  organization: string;
  bio: string;
}

export interface ProfileUpdateFormInput {
  displayName: string;
  preferredPlatform: PreferredPlatform;
  preferredLanguage: AppLanguage;
  phone: string;
  organization: string;
  bio: string;
  photoURL?: string;
}

export interface ValidationErrors {
  displayName?: string;
  username?: string;
  phone?: string;
  organization?: string;
  bio?: string;
}

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_\-]/g, '')
    .slice(0, ACCOUNT_CONSTRAINTS.USERNAME_MAX);
}

export function suggestUsernameFromEmail(
  email?: string | null,
  displayName?: string | null
): string {
  const baseSource = email?.split('@')[0] || displayName || 'member';
  const cleaned = normalizeUsername(baseSource);
  if (cleaned.length >= ACCOUNT_CONSTRAINTS.USERNAME_MIN) {
    return cleaned;
  }
  const padded = `${cleaned || 'user'}_v`;
  return padded.slice(0, ACCOUNT_CONSTRAINTS.USERNAME_MAX);
}

export function sanitizePhotoURL(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (
    /^\/api\/uploads\/avatars\/[a-zA-Z0-9._\-]+$/.test(trimmed) &&
    !trimmed.includes('..')
  ) {
    return trimmed.slice(0, ACCOUNT_CONSTRAINTS.PHOTO_URL_MAX);
  }
  if (!trimmed.startsWith('https://') && !trimmed.startsWith('http://')) {
    return '';
  }
  return trimmed.slice(0, ACCOUNT_CONSTRAINTS.PHOTO_URL_MAX);
}

export function sanitizeRegistrationInput(
  input: RegistrationFormInput
): RegistrationFormInput {
  return {
    displayName: input.displayName.trim().slice(0, ACCOUNT_CONSTRAINTS.DISPLAY_NAME_MAX),
    username: input.username.trim().toLowerCase().slice(0, ACCOUNT_CONSTRAINTS.USERNAME_MAX),
    preferredPlatform: PREFERRED_PLATFORMS.includes(input.preferredPlatform)
      ? input.preferredPlatform
      : 'all',
    preferredLanguage: input.preferredLanguage === 'en' ? 'en' : 'km',
    phone: input.phone.trim().slice(0, ACCOUNT_CONSTRAINTS.PHONE_MAX),
    organization: input.organization.trim().slice(0, ACCOUNT_CONSTRAINTS.ORG_MAX),
    bio: input.bio.trim().slice(0, ACCOUNT_CONSTRAINTS.BIO_MAX),
  };
}

export function validateRegistrationInput(
  input: RegistrationFormInput,
  lang: AppLanguage
): ValidationErrors {
  const errors: ValidationErrors = {};
  const isKm = lang === 'km';

  const displayName = input.displayName.trim();
  if (
    displayName.length < ACCOUNT_CONSTRAINTS.DISPLAY_NAME_MIN ||
    displayName.length > ACCOUNT_CONSTRAINTS.DISPLAY_NAME_MAX
  ) {
    errors.displayName = isKm
      ? 'ឈ្មោះពេញត្រូវមានចាប់ពី ២ ដល់ ៨០ តួអក្សរ។'
      : 'Full name must be between 2 and 80 characters.';
  }

  const username = input.username.trim().toLowerCase();
  if (
    username.length < ACCOUNT_CONSTRAINTS.USERNAME_MIN ||
    username.length > ACCOUNT_CONSTRAINTS.USERNAME_MAX ||
    !ACCOUNT_CONSTRAINTS.USERNAME_PATTERN.test(username)
  ) {
    errors.username = isKm
      ? 'ឈ្មោះសម្គាល់ (@username) ត្រូវមាន ៣–២៤ តួអក្សរ (អក្សរឡាតាំងតូច លេខ _ ឬ -)។'
      : 'Username must be 3–24 characters using lowercase letters, numbers, _ or -.';
  }

  const phone = input.phone.trim();
  if (
    phone.length > ACCOUNT_CONSTRAINTS.PHONE_MAX ||
    !ACCOUNT_CONSTRAINTS.PHONE_PATTERN.test(phone)
  ) {
    errors.phone = isKm
      ? 'លេខទូរស័ព្ទមិនត្រឹមត្រូវ (ប្រើបានតែលេខ និង + - ( ) ដកឃ្លា)។'
      : 'Enter a valid phone number (digits, +, -, parentheses, or spaces only).';
  }

  if (input.organization.trim().length > ACCOUNT_CONSTRAINTS.ORG_MAX) {
    errors.organization = isKm
      ? 'ឈ្មោះស្ថាប័ន ឬក្រុមហ៊ុនមិនអាចលើស ៨០ តួអក្សរទេ។'
      : 'Organization must be 80 characters or fewer.';
  }

  if (input.bio.trim().length > ACCOUNT_CONSTRAINTS.BIO_MAX) {
    errors.bio = isKm
      ? 'ការពិពណ៌នាខ្លីមិនអាចលើស ១៦០ តួអក្សរទេ។'
      : 'Bio must be 160 characters or fewer.';
  }

  return errors;
}

export function validateProfileUpdateInput(
  input: ProfileUpdateFormInput,
  lang: AppLanguage
): ValidationErrors {
  return validateRegistrationInput(
    {
      ...input,
      username: 'valid_handle',
    },
    lang
  );
}
