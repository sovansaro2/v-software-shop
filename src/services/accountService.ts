import {
  reauthenticateWithPopup,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import {
  ACCOUNT_CONSTRAINTS,
  sanitizePhotoURL,
  sanitizeRegistrationInput,
  type PreferredPlatform,
  type ProfileUpdateFormInput,
  type RegistrationFormInput,
} from '../lib/accountValidation';
import type { AppLanguage } from '../store/languageStore';

const BOOTSTRAP_ADMIN_EMAIL = 'sovansaro2025@gmail.com';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  username: string;
  photoURL: string;
  preferredPlatform: PreferredPlatform;
  preferredLanguage: AppLanguage;
  bio: string;
  onboardingCompleted: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface UserPrivateContactRecord {
  uid: string;
  email: string;
  phone: string;
  organization: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AccountBundle {
  profile: UserProfileRecord | null;
  privateContact: UserPrivateContactRecord | null;
  isAdmin: boolean;
}

export async function fetchAccountBundle(user: User): Promise<AccountBundle> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const contactPath = `users/${uid}/private/contact`;
  const adminPath = `admins/${uid}`;

  let profile: UserProfileRecord | null = null;
  let privateContact: UserPrivateContactRecord | null = null;
  let isAdmin =
    Boolean(user.emailVerified) &&
    user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

  try {
    const profileSnap = await getDoc(doc(db, 'users', uid));
    if (profileSnap.exists()) {
      profile = profileSnap.data() as UserProfileRecord;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (profile) {
    try {
      const contactSnap = await getDoc(doc(db, 'users', uid, 'private', 'contact'));
      if (contactSnap.exists()) {
        privateContact = contactSnap.data() as UserPrivateContactRecord;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, contactPath);
    }
  }

  if (!isAdmin) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      if (adminSnap.exists()) {
        isAdmin = true;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, adminPath);
    }
  }

  return { profile, privateContact, isAdmin };
}

export async function checkUsernameAvailability(
  rawUsername: string,
  currentUid: string
): Promise<{ available: boolean; ownedByCurrentUser: boolean }> {
  const normalized = rawUsername.trim().toLowerCase();
  if (
    normalized.length < ACCOUNT_CONSTRAINTS.USERNAME_MIN ||
    normalized.length > ACCOUNT_CONSTRAINTS.USERNAME_MAX ||
    !ACCOUNT_CONSTRAINTS.USERNAME_PATTERN.test(normalized)
  ) {
    return { available: false, ownedByCurrentUser: false };
  }

  const path = `usernames/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'usernames', normalized));
    if (!snap.exists()) {
      return { available: true, ownedByCurrentUser: false };
    }
    const ownerUid = (snap.data() as { uid?: string }).uid;
    return {
      available: ownerUid === currentUid,
      ownedByCurrentUser: ownerUid === currentUid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function completeUserRegistration(
  user: User,
  rawInput: RegistrationFormInput
): Promise<AccountBundle> {
  const uid = user.uid;
  const email = (user.email ?? '').trim().slice(0, ACCOUNT_CONSTRAINTS.EMAIL_MAX);
  if (!email || !ACCOUNT_CONSTRAINTS.EMAIL_PATTERN.test(email)) {
    throw new Error('Verified email address is required to complete registration.');
  }

  const clean = sanitizeRegistrationInput(rawInput);
  const availability = await checkUsernameAvailability(clean.username, uid);
  if (!availability.available) {
    throw new Error('USERNAME_TAKEN');
  }

  const photoURL = sanitizePhotoURL(user.photoURL);
  const now = serverTimestamp();

  const userRef = doc(db, 'users', uid);
  const contactRef = doc(db, 'users', uid, 'private', 'contact');
  const usernameRef = doc(db, 'usernames', clean.username);

  const batch = writeBatch(db);
  batch.set(userRef, {
    uid,
    displayName: clean.displayName,
    username: clean.username,
    photoURL,
    preferredPlatform: clean.preferredPlatform,
    preferredLanguage: clean.preferredLanguage,
    bio: clean.bio,
    onboardingCompleted: true,
    createdAt: now,
    updatedAt: now,
  });

  batch.set(contactRef, {
    uid,
    email,
    phone: clean.phone,
    organization: clean.organization,
    createdAt: now,
    updatedAt: now,
  });

  batch.set(usernameRef, {
    uid,
    username: clean.username,
    createdAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
  }

  if (user.displayName !== clean.displayName) {
    try {
      await updateProfile(user, { displayName: clean.displayName });
    } catch {
      // Non-fatal: Firestore profile is the source of truth
    }
  }

  return fetchAccountBundle(user);
}

export async function updateUserAccountProfile(
  user: User,
  existingProfile: UserProfileRecord,
  existingContact: UserPrivateContactRecord | null,
  rawInput: ProfileUpdateFormInput
): Promise<{ bundle: AccountBundle; changed: boolean }> {
  const uid = user.uid;
  const clean = sanitizeRegistrationInput({
    ...rawInput,
    username: existingProfile.username,
  });
  const photoURL =
    rawInput.photoURL !== undefined
      ? sanitizePhotoURL(rawInput.photoURL)
      : sanitizePhotoURL(existingProfile.photoURL || user.photoURL);

  const profileChanged =
    clean.displayName !== existingProfile.displayName ||
    clean.preferredPlatform !== existingProfile.preferredPlatform ||
    clean.preferredLanguage !== existingProfile.preferredLanguage ||
    clean.bio !== existingProfile.bio ||
    photoURL !== existingProfile.photoURL;

  const contactChanged =
    existingContact !== null &&
    (clean.phone !== existingContact.phone ||
      clean.organization !== existingContact.organization);

  if (!profileChanged && !contactChanged) {
    return {
      bundle: {
        profile: existingProfile,
        privateContact: existingContact,
        isAdmin:
          Boolean(user.emailVerified) &&
          user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL,
      },
      changed: false,
    };
  }

  const now = serverTimestamp();
  const batch = writeBatch(db);

  if (profileChanged) {
    batch.update(doc(db, 'users', uid), {
      displayName: clean.displayName,
      photoURL,
      preferredPlatform: clean.preferredPlatform,
      preferredLanguage: clean.preferredLanguage,
      bio: clean.bio,
      updatedAt: now,
    });
  }

  if (contactChanged) {
    batch.update(doc(db, 'users', uid, 'private', 'contact'), {
      phone: clean.phone,
      organization: clean.organization,
      updatedAt: now,
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }

  if (profileChanged && user.displayName !== clean.displayName) {
    try {
      await updateProfile(user, { displayName: clean.displayName });
    } catch {
      // Non-fatal
    }
  }

  const bundle = await fetchAccountBundle(user);
  return { bundle, changed: true };
}

export interface UploadedAvatarResult {
  url: string;
  fileName: string;
  sizeBytes: number;
}

async function getCurrentUserToken(): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentication required.');
  }
  return currentUser.getIdToken();
}

export function uploadAccountAvatar(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadedAvatarResult> {
  return new Promise((resolve, reject) => {
    void getCurrentUserToken()
      .then((token) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);

        xhr.open('POST', '/api/account/avatar');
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
            const parsed = JSON.parse(xhr.responseText) as UploadedAvatarResult & {
              error?: string;
            };
            if (xhr.status >= 200 && xhr.status < 300 && parsed?.url) {
              onProgress?.(100);
              resolve(parsed);
            } else {
              reject(
                new Error(
                  parsed?.error || `Profile photo upload failed (${xhr.status}).`
                )
              );
            }
          } catch {
            reject(new Error(`Profile photo upload failed (${xhr.status}).`));
          }
        };

        xhr.onerror = () =>
          reject(new Error('Network error while uploading profile photo.'));
        xhr.send(formData);
      })
      .catch(reject);
  });
}

export async function deleteAccountAvatar(url: string): Promise<void> {
  if (!url.startsWith('/api/uploads/avatars/')) return;
  try {
    const token = await getCurrentUserToken();
    await fetch('/api/account/avatar', {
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

export async function reauthenticateGoogleAccount(user: User): Promise<void> {
  await reauthenticateWithPopup(user, googleProvider);
}
