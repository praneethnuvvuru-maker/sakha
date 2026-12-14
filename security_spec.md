# Sakha Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Owner & PII Isolation**: `phoneNumber` and private diary entries live exclusively under `/users/{userId}/private/profile` and `/users/{userId}/diary/{entryId}`. Only the authenticated, verified owner (`request.auth.uid == userId`) can read, create, update, or delete them.
2. **Verified Identity**: Write operations require a verified sign-in provider — either SMS-verified phone authentication (`request.auth.token.phone_number` present and non-empty) or verified email/Google auth (`request.auth.token.email_verified == true`).
3. **Immutable Ownership & Creation Time**: `ownerId` must equal `request.auth.uid` on create and remain unchanged on update. `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on both create and update.
4. **Strict Keys & Bounded Sizes**: `hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update, strict string `.size()` bounds, integer range checks (`language` in 0..2, `goal` in `[3, 5, 7]`, `japaCount` in 0..108), and bounded array sizes (`days.size() <= 1500`, `bookmarks.size() <= 100`) with first-element type validation.
5. **Path Hardening**: All `{userId}` and `{entryId}` variables are validated via `isValidId()`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/private/profile`.
2. Unauthenticated write to `/users/u1/diary/e1`.
3. Cross-user `get` of `/users/u2/private/profile` while signed in as `u1`.
4. Cross-user `list` of `/users/u2/diary` while signed in as `u1`.
5. Unverified non-phone/unverified-email token creating `/users/u1/private/profile`.
6. Identity spoofing: `u1` creates `/users/u1/private/profile` with `ownerId: "u2"`.
7. Shadow/Ghost field injection: `u1` creates `/users/u1/private/profile` with `isAdmin: true`.
8. Invalid `displayName` exceeding 32 chars or empty string (`""`).
9. Invalid `phoneNumber` format (`"not-a-phone"`).
10. Client-forged `createdAt` / `updatedAt` timestamp not equal to `request.time`.
11. Mutating immutable `ownerId` or `createdAt` during `update` on `/users/u1/private/profile`.
12. Resource poisoning: creating `/users/u1/diary/bad$id` with illegal path characters or `text` > 1000 chars.
