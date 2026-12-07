# V Software — Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. **Identity Ownership Invariant**: Every `/users/{userId}` document must have `uid == userId == request.auth.uid`, and `uid` is immutable after creation.
2. **Verified Email Invariant**: All client write operations require an authenticated user with `request.auth.token.email_verified == true`.
3. **Zero Privilege Escalation Invariant**: Users cannot write to `/admins/{userId}` and cannot inject `role`, `isAdmin`, or any undeclared shadow fields into `/users/{userId}` or `/users/{userId}/private/contact`.
4. **PII Isolation Invariant (Split Collection)**: Sensitive PII (`email`, `phone`, `organization`) is never stored on `/users/{userId}`. It lives strictly in `/users/{userId}/private/contact`, readable and writable only by `isOwner(userId)` or `isAdmin()`, and requires the parent `/users/{userId}` document to exist (Master Gate + `existsAfter`/`getAfter` atomicity on create).
5. **Atomic Registration Invariant**: Creating `/users/{userId}`, `/users/{userId}/private/contact`, and `/usernames/{username}` occurs in a single atomic batch; subcollection and reservation creates enforce `existsAfter` / `getAfter` against `/users/{userId}`.
6. **Temporal Integrity Invariant**: `createdAt` must equal `request.time` on creation and remain immutable on update. `updatedAt` must always equal `request.time` on both create and update.
7. **Strict Path & Payload Bounds Invariant**: All path IDs match `^[a-zA-Z0-9_\-]+$` (max 128 chars, usernames `^[a-z0-9_\-]+$` 3–24 chars), and every string field enforces explicit `minLength`/`maxLength` limits matching `firebase-blueprint.json`.
8. **No Blanket List Scraping Invariant**: `allow list` is disabled (`false`) across `/users`, `/users/{userId}/private`, `/usernames`, and `/admins` so no client can scrape accounts or PII.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)

1. **Unauthenticated Profile Read**: Unauthenticated client calls `getDoc('/users/user-a')`.
2. **Cross-User Profile Read (PII / Privacy Leak)**: Authenticated `user-b` calls `getDoc('/users/user-a')`.
3. **Cross-User Private PII Read**: Authenticated `user-b` calls `getDoc('/users/user-a/private/contact')`.
4. **Users Collection List Scraping**: Authenticated `user-a` calls `getDocs('/users')`.
5. **Identity Spoofing on Create**: `user-a` tries to create `/users/user-b` or set `{ uid: 'user-b' }` inside `/users/user-a`.
6. **Shadow Field / Privilege Escalation**: `user-a` sends `{ ..., isAdmin: true, role: 'admin' }` to `/users/user-a` on create or update.
7. **Direct Admin Table Write**: `user-a` tries to create `/admins/user-a` with `{ uid: 'user-a', grantedAt: serverTimestamp() }`.
8. **Email Spoofing Attack**: Attacker with `email: 'sovansaro2025@gmail.com'` and `email_verified: false` attempts to read `/users/user-a` or write `/users/attacker`.
9. **Orphaned Private Contact Write (Atomicity Bypass)**: `user-a` attempts to create `/users/user-a/private/contact` without creating parent `/users/user-a` in the same batch.
10. **Immutable Field Tampering**: `user-a` updates `/users/user-a` attempting to modify `createdAt`, `uid`, `username`, or `onboardingCompleted: false`.
11. **Backdated Timestamp Poisoning**: `user-a` creates `/users/user-a` with a client-forged `createdAt: Timestamp.fromDate(new Date('2020-01-01'))` instead of `request.time`.
12. **Resource / Value Poisoning**: `user-a` updates `displayName` with a 1,000-character string or non-string (`displayName: true`), or targets an invalid path ID containing injection characters (`/users/user..evil$id`).
