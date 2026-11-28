# VALNUSA Technical Business Advisor (VTBA) — Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every `/sessions/{sessionId}`, `/sessions/{sessionId}/messages/{messageId}`, and `/assessments/{assessmentId}` document MUST have `ownerId == request.auth.uid`.
2. **Master Gate on Messages**: A message under `/sessions/{sessionId}/messages/{messageId}` CANNOT be read or written unless the parent `/sessions/{sessionId}` exists and has `ownerId == request.auth.uid`, and `incoming().sessionId == sessionId`.
3. **PII Isolation**: User email addresses reside exclusively at `/users/{userId}/private/profile` and are never readable or listable by non-owners.
4. **No Self-Escalation**: External users cannot write to `/admins/{uid}`, `/internal_roster/{uid}`, or `/internal_briefs/{briefId}`. Only verified admins (bootstrapped `valnusa.solutions@gmail.com` with `email_verified == true` or existing `/admins/{uid}`) may manage internal authorization.
5. **Internal Confidentiality**: `/internal_briefs/{briefId}` is strictly inaccessible (no read, list, create, update, or delete) to external users.
6. **Temporal & Schema Integrity**: Every `create` enforces `createdAt == request.time`; every `update` enforces `updatedAt == request.time`, immutable `ownerId`/`createdAt`, strict `hasOnly()` key sets, and size-bounded strings.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Role Escalation on Profile Create**: External user writes `{ uid, displayName, role: "internal_verified", ... }` to `/users/{uid}` -> MUST fail (`hasOnly` rejects unknown `role` field).
2. **Spoofed Admin Email (Unverified)**: Attacker sets token `email: "valnusa.solutions@gmail.com"` with `email_verified: false` to read `/internal_briefs` -> MUST fail (`email_verified == true` gate).
3. **Cross-Tenant Session Read**: User B attempts `get(/sessions/sessionA)` or `list(/sessions)` without `ownerId == B` filter -> MUST fail.
4. **Orphaned Message Injection**: User B attempts to write `/sessions/sessionA/messages/msg1` with `ownerId: B` -> MUST fail (Master Gate `get(/sessions/sessionA).data.ownerId == B` fails).
5. **Shadow Field Injection on Session Update**: Owner updates `/sessions/sessionA` adding `{ accessTier: "internal_verified" }` or `{ extraFlag: true }` -> MUST fail (`affectedKeys().hasOnly(...)` blocks `accessTier` mutation).
6. **PII Cross-User Scrape**: User B attempts `get(/users/userA/private/profile)` or `list(/users)` -> MUST fail.
7. **ID Poisoning (Denial of Wallet)**: User creates `/sessions/` with 1.5KB junk document ID -> MUST fail (`isValidId(sessionId)` size & regex guard).
8. **Backdated Timestamp Forgery**: User creates `/assessments/a1` with `createdAt: "2020-01-01T00:00:00Z"` -> MUST fail (`createdAt == request.time` check).
9. **Owner Reassignment**: User A updates `/assessments/a1` setting `ownerId: "userB"` -> MUST fail (`incoming().ownerId == existing().ownerId`).
10. **External Read of Internal Briefs**: Verified external Google user attempts `list(/internal_briefs)` -> MUST fail (`isInternalVerified()` is false).
11. **External Self-Registration to Internal Roster**: External user writes `/internal_roster/{uid}` -> MUST fail (`isAdmin()` required).
12. **Oversized Content Payload**: User writes a 200KB string to `AdvisorySession.title` -> MUST fail (`title.size() <= 180`).
