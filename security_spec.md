# ClarityMed Firestore Security Specification

## 1. Data Invariants
1. A user consent document at `/users/{userId}` can only be read, created, updated, or deleted by the verified authenticated user whose `request.auth.uid == userId`.
2. A personal health report at `/users/{userId}/healthReports/{reportId}` can only be read, listed, created, or deleted by the verified authenticated owner (`request.auth.uid == userId`), and only when `data.userId == request.auth.uid` and `data.id == reportId`.
3. Client-supplied timestamps are rejected; `createdAt` and `consentUpdatedAt` must equal `request.time`.
4. All IDs (`userId`, `reportId`, `uid`) must match `^[a-zA-Z0-9_\-]+$` and stay within 128 characters.
5. Unlisted/extra shadow fields (such as `isAdmin`, `role`, `isVerified`) are rejected via strict `keys().hasAll(...) && keys().hasOnly(...)`.

## 2. Adversarial Payloads ("Dirty Dozen" Scenarios)
1. Unauthenticated read of `/users/u1` -> `PERMISSION_DENIED`
2. Cross-user read of `/users/u2/healthReports/r1` while signed in as `u1` -> `PERMISSION_DENIED`
3. Unverified email (`email_verified == false`) creating `/users/u1` -> `PERMISSION_DENIED`
4. Identity spoofing (`uid: "other-user"`) on `/users/u1` create -> `PERMISSION_DENIED`
5. Shadow field injection (`isAdmin: true`) on `/users/u1` create -> `PERMISSION_DENIED`
6. Forged client timestamp (`createdAt: "2020-01-01"`) on `/users/u1/healthReports/r1` -> `PERMISSION_DENIED`
7. Oversized `title` (> 200 chars) on `/users/u1/healthReports/r1` -> `PERMISSION_DENIED`
8. Invalid `reportId` containing special characters or > 128 chars -> `PERMISSION_DENIED`
9. Mutating immutable `createdAt` or `uid` on `/users/u1` update -> `PERMISSION_DENIED`
10. Modifying `healthReports/{reportId}` (reports are immutable snapshots; users create or delete them) -> `PERMISSION_DENIED`
11. Mismatched `data.id != reportId` or `data.userId != userId` on create -> `PERMISSION_DENIED`
12. Cross-user list query on `/users/u2/healthReports` while signed in as `u1` -> `PERMISSION_DENIED`
