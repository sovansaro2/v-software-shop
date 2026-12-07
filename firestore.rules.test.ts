/**
 * Phase 0 Security Test Specification for V Software Firestore Rules.
 * Verifies that all "Dirty Dozen" adversarial payloads are rejected (PERMISSION_DENIED)
 * and that legitimate atomic registration and owner profile updates pass.
 *
 * Run against the Firestore Emulator with @firebase/rules-unit-testing when testing locally.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  actor: {
    uid: string | null;
    email?: string;
    email_verified?: boolean;
  };
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Profile Read',
    actor: { uid: null },
    operation: 'get',
    path: '/users/user-a',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User Profile Read',
    actor: { uid: 'user-b', email: 'b@example.com', email_verified: true },
    operation: 'get',
    path: '/users/user-a',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-User Private PII Read',
    actor: { uid: 'user-b', email: 'b@example.com', email_verified: true },
    operation: 'get',
    path: '/users/user-a/private/contact',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Users Collection List Scraping',
    actor: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    operation: 'list',
    path: '/users',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing on Create',
    actor: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    operation: 'create',
    path: '/users/user-a',
    payload: {
      uid: 'user-b',
      displayName: 'Spoofed User',
      username: 'spoofed_user',
      photoURL: '',
      preferredPlatform: 'macOS',
      preferredLanguage: 'km',
      bio: '',
      onboardingCompleted: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Privilege Escalation',
    actor: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    operation: 'update',
    path: '/users/user-a',
    payload: {
      displayName: 'Legit Name',
      isAdmin: true,
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Direct Admin Record Injection',
    actor: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    operation: 'create',
    path: '/admins/user-a',
    payload: {
      uid: 'user-a',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unverified Admin Email Spoofing',
    actor: {
      uid: 'attacker-uid',
      email: 'sovansaro2025@gmail.com',
      email_verified: false,
    },
    operation: 'get',
    path: '/users/user-a',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Orphaned Private Contact Creation (Missing Parent User)',
    actor: { uid: 'orphan-uid', email: 'orphan@example.com', email_verified: true },
    operation: 'create',
    path: '/users/orphan-uid/private/contact',
    payload: {
      uid: 'orphan-uid',
      email: 'orphan@example.com',
      phone: '+85512345678',
      organization: 'Orphan Corp',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Field Tampering (uid / username / createdAt)',
    actor: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    operation: 'update',
    path: '/users/user-a',
    payload: {
      username: 'hijacked_handle',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Forged Backdated Timestamp on Create',
    actor: { uid: 'user-c', email: 'c@example.com', email_verified: true },
    operation: 'create',
    path: '/users/user-c',
    payload: {
      uid: 'user-c',
      displayName: 'Backdated User',
      username: 'backdated_c',
      photoURL: '',
      preferredPlatform: 'Windows',
      preferredLanguage: 'en',
      bio: '',
      onboardingCompleted: true,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Value Poisoning (Oversized / Wrong Type Display Name)',
    actor: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    operation: 'update',
    path: '/users/user-a',
    payload: {
      displayName: 'A'.repeat(1000),
    },
    expected: 'PERMISSION_DENIED',
  },
];
