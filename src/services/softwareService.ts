import type { User } from 'firebase/auth';
import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import {
  buildSafeSlug,
  buildSafeSoftwareId,
  getDefaultReleaseDate,
  sanitizeSoftwareInput,
  type SoftwareFormInput,
} from '../lib/softwareValidation';
import type {
  Product,
  ProductCategory,
  ProductDeviceType,
  ProductPlatform,
  ProductStatus,
} from '../types/product';
import { getIconPalette } from '../components/products/ProductAppIcon';

export interface SoftwareDocument {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  taglineEn: string;
  description: string;
  descriptionEn: string;
  category: ProductCategory;
  deviceType: ProductDeviceType;
  platforms: ProductPlatform[];
  price: number;
  isFree: boolean;
  version: string;
  fileSize: string;
  fileSizeBytes: number;
  hasPackage?: boolean;
  /** Hydrated only in admin Studio from software/{id}/private/package */
  packageUrl?: string;
  packageFileName: string;
  sha256?: string;
  downloadCount?: number;
  icon: string;
  screenshots: string[];
  requirements: string[];
  features: string[];
  changelogVersion: string;
  changelogDate: string;
  changelogNotes: string[];
  releaseDate: string;
  status: ProductStatus;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface SoftwarePrivatePackageDocument {
  softwareId: string;
  packageUrl: string;
  packageFileName: string;
  fileSizeBytes: number;
  sha256: string;
  updatedBy: string;
  updatedAt: Timestamp | null;
}

export interface UploadedPackageResult {
  url: string;
  fileName: string;
  originalName: string;
  sizeBytes: number;
  sizeFormatted: string;
  sha256?: string;
}

export interface UploadedImageResult {
  url: string;
  fileName: string;
  sizeBytes: number;
}

export function softwareDocToProduct(docData: SoftwareDocument): Product {
  const hasChangelog = docData.changelogNotes.length > 0;
  return {
    id: docData.id,
    slug: docData.slug,
    name: docData.name,
    tagline: docData.tagline || docData.taglineEn || docData.name,
    taglineEn: docData.taglineEn || docData.tagline || docData.name,
    description: docData.description || docData.descriptionEn || '',
    descriptionEn: docData.descriptionEn || docData.description || '',
    category: docData.category,
    deviceType: docData.deviceType,
    price: docData.price,
    currency: 'USD',
    version: docData.version,
    platforms: docData.platforms,
    icon: docData.icon,
    colors: getIconPalette(docData.icon).colors,
    features:
      docData.features.length > 0
        ? docData.features
        : docData.platforms.slice(0, 3),
    screenshots: docData.screenshots,
    requirements: docData.requirements,
    isFree: docData.isFree,
    isFeatured: true,
    status: docData.status,
    fileSize: docData.fileSize,
    fileSizeBytes: docData.fileSizeBytes,
    hasPackage: Boolean(docData.hasPackage || docData.packageUrl),
    packageFileName: docData.packageFileName || undefined,
    sha256: docData.sha256 || undefined,
    downloadCount: docData.downloadCount ?? 0,
    releaseDate: docData.releaseDate,
    changelog: hasChangelog
      ? [
          {
            version: docData.changelogVersion || docData.version,
            date: docData.changelogDate || docData.releaseDate,
            changes: docData.changelogNotes,
          },
        ]
      : [],
    source: 'cloud',
  };
}

function sortByNewest(items: SoftwareDocument[]): SoftwareDocument[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

export async function fetchPublishedSoftware(): Promise<SoftwareDocument[]> {
  const path = 'software';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'available'),
      limit(50)
    );
    const snap = await getDocs(q);
    return sortByNewest(snap.docs.map((d) => d.data() as SoftwareDocument));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllManagedSoftware(): Promise<SoftwareDocument[]> {
  const path = 'software';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return sortByNewest(snap.docs.map((d) => d.data() as SoftwareDocument));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSoftwarePrivatePackage(
  softwareId: string
): Promise<SoftwarePrivatePackageDocument | null> {
  const path = `software/${softwareId}/private/package`;
  try {
    const snap = await getDoc(doc(db, 'software', softwareId, 'private', 'package'));
    if (!snap.exists()) return null;
    return snap.data() as SoftwarePrivatePackageDocument;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchSoftwareById(
  id: string
): Promise<SoftwareDocument | null> {
  const path = `software/${id}`;
  try {
    const snap = await getDoc(doc(db, 'software', id));
    if (!snap.exists()) return null;
    const base = snap.data() as SoftwareDocument;
    try {
      const privatePkg = await fetchSoftwarePrivatePackage(id);
      if (privatePkg) {
        return {
          ...base,
          hasPackage: Boolean(privatePkg.packageUrl),
          packageUrl: privatePkg.packageUrl,
          packageFileName: privatePkg.packageFileName || base.packageFileName,
          fileSizeBytes: privatePkg.fileSizeBytes ?? base.fileSizeBytes,
          sha256: privatePkg.sha256 || base.sha256,
        };
      }
    } catch {
      // Non-admin or unmigrated doc; return base catalog record safely
    }
    return base;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createSoftwareItem(
  user: User,
  rawInput: SoftwareFormInput
): Promise<SoftwareDocument> {
  const clean = sanitizeSoftwareInput(rawInput);
  const id = buildSafeSoftwareId(clean.name);
  const slug = buildSafeSlug(clean.name);
  const now = serverTimestamp();
  const hasPackage = Boolean(clean.packageUrl);

  const publicPayload = {
    id,
    slug,
    name: clean.name,
    tagline: clean.tagline,
    taglineEn: clean.taglineEn,
    description: clean.description,
    descriptionEn: clean.descriptionEn,
    category: clean.category,
    deviceType: clean.deviceType,
    platforms: clean.platforms,
    price: clean.price,
    isFree: clean.price === 0,
    version: clean.version,
    fileSize: clean.fileSize,
    fileSizeBytes: clean.fileSizeBytes,
    hasPackage,
    packageFileName: clean.packageFileName,
    sha256: clean.sha256,
    downloadCount: 0,
    icon: clean.icon,
    screenshots: clean.screenshots,
    requirements: clean.requirements,
    features: clean.features,
    changelogVersion: clean.changelogVersion,
    changelogDate: clean.changelogDate,
    changelogNotes: clean.changelogNotes,
    releaseDate: clean.releaseDate,
    status: clean.status,
    createdBy: user.uid,
    createdAt: now,
    updatedAt: now,
  };

  const privatePackagePayload = {
    softwareId: id,
    packageUrl: clean.packageUrl,
    packageFileName: clean.packageFileName,
    fileSizeBytes: clean.fileSizeBytes,
    sha256: clean.sha256,
    updatedBy: user.uid,
    updatedAt: now,
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'software', id), publicPayload);
  batch.set(doc(db, 'software', id, 'private', 'package'), privatePackagePayload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `software/${id}`);
  }

  return {
    ...publicPayload,
    packageUrl: clean.packageUrl,
    createdAt: null,
    updatedAt: null,
  };
}

export async function updateSoftwareItem(
  existing: SoftwareDocument,
  rawInput: SoftwareFormInput
): Promise<SoftwareDocument> {
  const currentUid = auth.currentUser?.uid || existing.createdBy;
  const clean = sanitizeSoftwareInput(rawInput);
  const nextSlug =
    clean.name !== existing.name ? buildSafeSlug(clean.name) : existing.slug;
  const now = serverTimestamp();
  const hasPackage = Boolean(clean.packageUrl);

  const updatePayload = {
    slug: nextSlug,
    name: clean.name,
    tagline: clean.tagline,
    taglineEn: clean.taglineEn,
    description: clean.description,
    descriptionEn: clean.descriptionEn,
    category: clean.category,
    deviceType: clean.deviceType,
    platforms: clean.platforms,
    price: clean.price,
    isFree: clean.price === 0,
    version: clean.version,
    fileSize: clean.fileSize,
    fileSizeBytes: clean.fileSizeBytes,
    hasPackage,
    packageUrl: deleteField(),
    packageFileName: clean.packageFileName,
    sha256: clean.sha256,
    icon: clean.icon,
    screenshots: clean.screenshots,
    requirements: clean.requirements,
    features: clean.features,
    changelogVersion: clean.changelogVersion,
    changelogDate: clean.changelogDate,
    changelogNotes: clean.changelogNotes,
    releaseDate: clean.releaseDate,
    status: clean.status,
    updatedAt: now,
  };

  const privatePackagePayload = {
    softwareId: existing.id,
    packageUrl: clean.packageUrl,
    packageFileName: clean.packageFileName,
    fileSizeBytes: clean.fileSizeBytes,
    sha256: clean.sha256,
    updatedBy: currentUid,
    updatedAt: now,
  };

  const batch = writeBatch(db);
  batch.update(doc(db, 'software', existing.id), updatePayload);
  batch.set(
    doc(db, 'software', existing.id, 'private', 'package'),
    privatePackagePayload
  );

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `software/${existing.id}`
    );
  }

  return {
    ...existing,
    slug: nextSlug,
    name: clean.name,
    tagline: clean.tagline,
    taglineEn: clean.taglineEn,
    description: clean.description,
    descriptionEn: clean.descriptionEn,
    category: clean.category,
    deviceType: clean.deviceType,
    platforms: clean.platforms,
    price: clean.price,
    isFree: clean.price === 0,
    version: clean.version,
    fileSize: clean.fileSize,
    fileSizeBytes: clean.fileSizeBytes,
    hasPackage,
    packageUrl: clean.packageUrl,
    packageFileName: clean.packageFileName,
    sha256: clean.sha256,
    icon: clean.icon,
    screenshots: clean.screenshots,
    requirements: clean.requirements,
    features: clean.features,
    changelogVersion: clean.changelogVersion,
    changelogDate: clean.changelogDate,
    changelogNotes: clean.changelogNotes,
    releaseDate: clean.releaseDate,
    status: clean.status,
    updatedAt: existing.updatedAt,
  };
}

export async function deleteSoftwareItem(item: SoftwareDocument): Promise<void> {
  let privatePackageUrl = item.packageUrl || '';
  try {
    const privatePkg = await fetchSoftwarePrivatePackage(item.id);
    if (privatePkg?.packageUrl) {
      privatePackageUrl = privatePkg.packageUrl;
    }
  } catch {
    // Proceed with delete even if private doc was absent
  }

  const batch = writeBatch(db);
  batch.delete(doc(db, 'software', item.id, 'private', 'package'));
  batch.delete(doc(db, 'software', item.id));

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `software/${item.id}`);
  }

  // Best-effort cleanup of local uploaded assets associated with this listing
  const assetUrls = [
    privatePackageUrl,
    item.icon,
    ...item.screenshots,
  ].filter((url) => url && url.startsWith('/api/uploads/'));

  await Promise.allSettled(assetUrls.map((url) => deleteUploadedAsset(url)));
}

export async function importStarterCatalogToFirestore(
  user: User,
  starters: Product[]
): Promise<number> {
  const batch = writeBatch(db);
  const itemsToImport = starters.slice(0, 10);
  const now = serverTimestamp();

  for (const product of itemsToImport) {
    const clean = sanitizeSoftwareInput({
      name: product.name,
      tagline: product.tagline,
      taglineEn: product.taglineEn,
      description: product.description,
      descriptionEn: product.descriptionEn,
      category: product.category,
      deviceType: product.deviceType,
      platforms: product.platforms,
      price: product.price ?? 0,
      version: product.version,
      fileSize: product.fileSize ?? '180 MB',
      fileSizeBytes: 0,
      packageUrl: '',
      packageFileName: '',
      sha256: product.sha256 ?? '',
      icon: product.icon,
      screenshots: product.screenshots,
      requirements: product.requirements,
      features: product.features,
      changelogVersion: product.changelog?.[0]?.version ?? product.version,
      changelogDate:
        product.changelog?.[0]?.date ??
        product.releaseDate ??
        getDefaultReleaseDate(),
      changelogNotes: product.changelog?.[0]?.changes ?? [],
      releaseDate: product.releaseDate ?? getDefaultReleaseDate(),
      status: product.status,
    });

    const { packageUrl: _omitPrivateUrl, ...publicClean } = clean;
    void _omitPrivateUrl;

    const id = product.id;
    batch.set(doc(db, 'software', id), {
      id,
      slug: product.slug,
      ...publicClean,
      hasPackage: false,
      downloadCount: 0,
      isFree: clean.price === 0,
      createdBy: user.uid,
      createdAt: now,
      updatedAt: now,
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'software');
  }

  return itemsToImport.length;
}

async function getFirebaseIdToken(): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('AUTH_REQUIRED');
  }
  return currentUser.getIdToken();
}

function parseContentDispositionFilename(
  header: string | null,
  fallback: string
): string {
  if (!header) return fallback;
  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      // Fallback below
    }
  }
  const plainMatch = /filename="?([^";]+)"?/i.exec(header);
  return plainMatch?.[1] || fallback;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

/**
 * Downloads a protected software installer via /api/download/:id using the
 * caller's verified Firebase ID token.
 */
export async function downloadProtectedSoftware(
  softwareId: string,
  fallbackFileName?: string
): Promise<void> {
  const token = await getFirebaseIdToken();
  const response = await fetch(
    `/api/download/${encodeURIComponent(softwareId)}`,
    {
      method: 'GET',
      credentials: 'include',
      headers: {
        'X-Firebase-Auth': token,
      },
    }
  );

  if (!response.ok) {
    if (response.status === 401) throw new Error('AUTH_REQUIRED');
    if (response.status === 403) throw new Error('PURCHASE_REQUIRED');
    if (response.status === 404) throw new Error('PACKAGE_NOT_FOUND');
    throw new Error('DOWNLOAD_FAILED');
  }

  const blob = await response.blob();
  const fileName = parseContentDispositionFilename(
    response.headers.get('content-disposition'),
    fallbackFileName || `${softwareId}`
  );
  triggerBlobDownload(blob, fileName);
}

/**
 * Admin-only download helper for verifying an uploaded installer inside Studio.
 */
export async function downloadAdminDraftPackage(
  packageUrl: string,
  preferredName?: string
): Promise<void> {
  const match = /^\/api\/uploads\/packages\/([a-zA-Z0-9._\-]+)$/.exec(
    packageUrl.trim()
  );
  if (!match) {
    throw new Error('PACKAGE_NOT_FOUND');
  }
  const token = await getFirebaseIdToken();
  const storedName = match[1];
  const querySuffix = preferredName
    ? `?name=${encodeURIComponent(preferredName)}`
    : '';

  const response = await fetch(
    `/api/admin/upload/package/${encodeURIComponent(storedName)}${querySuffix}`,
    {
      method: 'GET',
      credentials: 'include',
      headers: {
        'X-Firebase-Auth': token,
      },
    }
  );

  if (!response.ok) {
    throw new Error('DOWNLOAD_FAILED');
  }

  const blob = await response.blob();
  const fileName = parseContentDispositionFilename(
    response.headers.get('content-disposition'),
    preferredName || storedName
  );
  triggerBlobDownload(blob, fileName);
}

export function uploadSoftwarePackage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedPackageResult> {
  return new Promise((resolve, reject) => {
    void getFirebaseIdToken()
      .then((token) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);

        xhr.open('POST', '/api/admin/upload/package');
        xhr.withCredentials = true;
        xhr.setRequestHeader('X-Firebase-Auth', token);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && onProgress) {
            onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
          }
        };

        xhr.onload = () => {
          try {
            const parsed = JSON.parse(xhr.responseText) as UploadedPackageResult & {
              error?: string;
            };
            if (xhr.status >= 200 && xhr.status < 300) {
              onProgress?.(100);
              resolve(parsed);
            } else {
              reject(new Error(parsed.error || 'Upload failed.'));
            }
          } catch {
            reject(new Error(`Upload failed (${xhr.status}).`));
          }
        };

        xhr.onerror = () => reject(new Error('Network error while uploading file.'));
        xhr.send(formData);
      })
      .catch(reject);
  });
}

export function uploadSoftwareImage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedImageResult> {
  return new Promise((resolve, reject) => {
    void getFirebaseIdToken()
      .then((token) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);

        xhr.open('POST', '/api/admin/upload/image');
        xhr.withCredentials = true;
        xhr.setRequestHeader('X-Firebase-Auth', token);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && onProgress) {
            onProgress(
              Math.min(100, Math.round((event.loaded / event.total) * 100))
            );
          }
        };

        xhr.onload = () => {
          try {
            const data = JSON.parse(xhr.responseText) as UploadedImageResult & {
              error?: string;
            };
            if (xhr.status >= 200 && xhr.status < 300 && data?.url) {
              onProgress?.(100);
              resolve(data);
            } else {
              reject(
                new Error(data?.error || `Image upload failed (${xhr.status}).`)
              );
            }
          } catch {
            reject(new Error(`Image upload failed (${xhr.status}).`));
          }
        };

        xhr.onerror = () =>
          reject(new Error('Network error while uploading image.'));
        xhr.send(formData);
      })
      .catch(reject);
  });
}

export async function deleteUploadedAsset(url: string): Promise<void> {
  if (!url.startsWith('/api/uploads/')) return;
  try {
    const token = await getFirebaseIdToken();
    await fetch('/api/admin/upload', {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'X-Firebase-Auth': token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    });
  } catch {
    // Non-fatal cleanup
  }
}
