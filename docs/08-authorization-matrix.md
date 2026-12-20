# 08 - Authorization Matrix

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro - Catering Service Management Platform |
| Document Title | Role-Based Access Control and Resource Ownership Matrix |
| Version | 0.1 (Draft) |
| Status | Draft - implementation-ready MVP authorization contract |
| Source Basis | `docs/02-srs.md`, `docs/03-user-stories.md`, `docs/04-business-rules.md`, `docs/05-system-architecture.md`, `docs/06-database-design.md`, `docs/07-api-documentation.md` |
| Scope | Roles, permissions, resource ownership, API authorization mapping, denial behavior, privilege-escalation prevention, and SRS/FR/BR traceability for the CaterPro MVP. |

## 2. Purpose and Scope

This document translates the confirmed CaterPro RBAC and ownership decisions into a single authorization contract for the Next.js client, Express backend, Better Auth integration, Stripe payment flow, and Gemini-backed AI assistant.

It does **not** define application code, new business rules, unsupported features, or unapproved refund/quotation workflows. It does not redefine Better Auth internal routes or JWT/JWKS configuration values that are version-dependent.

### 2.1 Contract Labels

- **Confirmed:** Required by SRS, business rules, architecture, database design, or API documentation.
- **Technical Recommendation:** Implementation-oriented control that supports confirmed requirements without changing policy.
- **PENDING:** Unresolved detail; must not be treated as final behavior.
- **Better Auth-managed:** Implemented by Better Auth; exact route/method/configuration is version-dependent.
- **System-only:** Backend action performed by Express domain services, not a caller permission.

## 3. Authorization Principles

1. **Frontend protection is UX only.** Next.js route guards and role-aware navigation do not enforce access. Express is authoritative for every protected API request.
2. **Client role values are never trusted.** Role is loaded from MongoDB (`users.role`) for each protected request. JWT role claims are not the sole authorization source.
3. **JWT verification is mandatory.** Express verifies the bearer JWT signature using Better Auth JWKS and validates issuer, audience, and expiration before trusting identity context. The Better Auth Bearer plugin is not a substitute for JWT verification.
4. **Primary session and JWT remain separate.** Better Auth owns primary sessions and auth flows; the JWT plugin provides tokens for Express API requests.
5. **Ownership is data-driven.** Customer scoped by `customerId`; Manager scoped by `managerId`; Admin scoped platform-wide. Ownership fields come from stored records, not client payloads.
6. **Role integrity is protected.** New users default to `Customer`, including Google sign-up. Users cannot self-assign or self-modify `Manager` or `Admin`. Manager access requires Admin-controlled approval.
7. **State rules are enforced at write time.** Pending-only cancellation, Pending-only decisions, normal event-progress sequence, post-completion payment eligibility, one-review-per-booking, and notification ownership are revalidated server-side.
8. **No manual financial override.** No Customer, Manager, or Admin endpoint marks a payment as `Paid`. Only verified backend payment processing may change payment state.
9. **Unresolved decisions stay PENDING.** No visibility policy, refund workflow, confirmed-booking exception, quotation negotiation, advance/partial payment, or unapproved notification channel is introduced.

## 4. Roles and Actors

| Actor | Authenticated? | How Access Is Obtained | Scope | Relevant Endpoints |
|---|---|---|---|---|
| Guest / Unauthenticated Visitor | No | Public access only; no registered role | Public navigation, package discovery, package details, auth entry points | Public endpoints in Section 5 and `/api/auth/*` auth flows |
| Customer | Yes | Default role for every new registration, including Google sign-up | Own profile, bookings, payments, reviews, notifications, dashboard; may submit a Manager-access request | Customer endpoints and shared role-scoped read endpoints |
| Catering Manager | Yes | Admin-controlled approval and role change after a Customer Manager-access request | Own packages, own bookings, own payment/revenue views, own profile, own dashboard | Manager endpoints and shared role-scoped read endpoints |
| Admin | Yes | Restricted authorized Admin role assignment; no self-service path | Platform-wide users, managers, categories, packages, bookings, transactions, awaiting-payment visibility, dashboard | Admin endpoints and shared role-scoped read endpoints |
| System / Express backend | N/A | Trusted server-side domain services | Enforces RBAC, ownership, state transitions, Stripe verification, notification creation, AI grounding | No client-callable “system” endpoint |

Only three registered roles exist: `Customer`, `Catering Manager`, and `Admin`. Guest is unauthenticated and is not a stored role.

## 5. Role-Permission Matrix

“Public” means Guest plus authenticated roles; authenticated users are not denied public browsing.

| ID | Permission | Allowed Role(s) | Resource Ownership Requirement | Relevant API Endpoint(s) | Backend Enforcement Rule | Explicitly Forbidden Actions | Traceability |
|---|---|---|---|---|---|---|---|
| P-AUTH-01 | Register / Google sign-up | Guest; new account becomes Customer | New account belongs to creator; role assigned by backend | `/api/auth/*` (Better Auth-managed) | Better Auth validates account input; backend default role is `Customer`. Client-supplied role is ignored. | No Manager/Admin self-selection; no privileged role payload; no bypass of approval flow. | FR-AUTH-001/003/004; BR-AUTH-001/002/003 |
| P-AUTH-02 | Login, logout, session restore | Guest for login; authenticated user for logout | Session belongs to authenticated user | `/api/auth/*` (Better Auth-managed) | Better Auth owns session lifecycle. JWT is a separate token and does not replace the primary session. | No privilege derived from login alone; Bearer plugin is not a JWT-verification substitute. | FR-AUTH-002/005; Architecture 8 |
| P-AUTH-03 | Call a protected API with JWT | Customer, Catering Manager, Admin | Verified identity; current role loaded from MongoDB | All protected `/api/v1/*` endpoints | Verify JWT via Better Auth JWKS; validate issuer, audience, expiration; load `users.role`; then RBAC/ownership checks. | Missing, invalid, or expired JWT is rejected. JWT role claims alone are not authority. | FR-AUTH-007/008/009; NFR-SEC-001/004 |
| P-AUTH-04 | View own identity and role context | Customer, Catering Manager, Admin | Self only | `GET /api/v1/me` | Returns current identity and MongoDB-loaded role; no mutation performed. | Cannot change role or privileges through `/me`. | FR-AUTH-006/008; FR-PUB-008 |
| P-AUTH-05 | Update own profile | Customer; Catering Manager | Customer own profile; Manager own personal/business profile | `PATCH /api/v1/customers/me/profile`; `PATCH /api/v1/managers/me/profile` | Allowed-field allowlist; ownership from authenticated identity; no privileged fields accepted. | Cannot edit another user's profile; cannot set `role`, password via app profile payload, prices, payment fields, or privileged flags. | FR-CUS-009; FR-MGR-013; BR-AUTH-003 |
| P-AUTH-06 | Submit Manager-access request | Customer only | `managerAccessRequests.userId` must equal authenticated customer | `POST /api/v1/manager-access-requests` | Customer role required; backend sets requester and requested role. Submission does not grant Manager access. | Guest/Manager/Admin cannot submit; Customer cannot approve own request; extra form fields are PENDING. | FR-CUS-011; BR-AUTH-004; SRS 8.3 PENDING |
| P-AUTH-07 | Review and decide Manager-access requests | Admin only | Request record; decision metadata `decidedBy` is the Admin | `GET /api/v1/admin/manager-access-requests`; `GET /api/v1/admin/manager-access-requests/{requestId}`; `PATCH /api/v1/admin/manager-access-requests/{requestId}` | Admin role from MongoDB; already-decided requests conflict; rejection leaves user as `Customer`. | Customer cannot decide own request; Manager cannot review; no self-approval or bypass. | FR-ADM-002/004; BR-AUTH-005; SRS 8.3 PENDING |
| P-AUTH-08 | Admin role change / manager activation | Admin only | Target user identified by path; action attributed to Admin | `PATCH /api/v1/admin/users/{userId}/role`; `PATCH /api/v1/admin/managers/{userId}` | Admin-only; Manager grants should follow the approved request workflow; additional Admin-role safeguards are PENDING. Activation body semantics and session/JWT effect are PENDING/implementation detail. | No user self-role change; no unconfirmed direct Manager promotion bypass; no client-controlled role value. | FR-ADM-002/004; BR-AUTH-003/005 |
| P-AUTH-09 | Protect privileged fields | System/backend only | N/A | All endpoints | Ignore or reject client-supplied `role`, price, total, amount, statuses, booking payment outcome, and `paid` flags. | Any self-elevation through profile, booking, package, review, or payment payload is rejected. | BR-AUTH-003; BR-BOOK-004; FR-DATA-003; NFR-SEC-006 |
| P-PKG-01 | Browse, search, filter, sort, view package details | Public: Guest, Customer, Manager, Admin | No ownership requirement; backend-sourced public data | `GET /api/v1/categories`; `GET /api/v1/packages`; `GET /api/v1/packages/featured`; `GET /api/v1/packages/{packageId}` | Backend queries only; no Admin-only fields exposed. Visibility/availability filtering is PENDING and is not applied as policy. | No frontend-only authoritative filtering; no assumption of unconfirmed visibility states; no testimonial endpoint in MVP. | FR-PUB-002/003/004/005/006; NFR-PERF-001; SRS 8.11 PENDING |
| P-PKG-02 | Create own package with embedded menu | Catering Manager only | `packages.managerId` equals authenticated manager | `POST /api/v1/managers/me/packages` | Stored under authenticated manager; menu items embedded; fixed price per person; category reference validated. | Customer/Guest/Admin cannot create packages through this endpoint; no separate menu CRUD; no client-set owner; no per-booking price override. | FR-MGR-002/003; BR-BOOK-001/002 |
| P-PKG-03 | View own packages | Catering Manager only | `packages.managerId` equals authenticated manager | `GET /api/v1/managers/me/packages`; `GET /api/v1/managers/me/packages/{packageId}` | Ownership filter applied in backend query and service. | Cannot view another manager's package through manager-owned endpoints. | FR-MGR-004; BR-AUTH-004 scope |
| P-PKG-04 | Update own package | Catering Manager owner only | `packages.managerId` equals authenticated manager | `PATCH /api/v1/managers/me/packages/{packageId}` | Ownership enforced; price changes affect future bookings only; existing snapshots immutable. Visibility fields are PENDING. | Cannot change an existing booking total or negotiate a per-booking price; cannot update another manager's package. | FR-MGR-005/009; BR-BOOK-003/004/005 |
| P-PKG-05 | Delete own package safely | Catering Manager owner only | `packages.managerId` equals authenticated manager | `DELETE /api/v1/managers/me/packages/{packageId}` | Historical booking integrity preserved; hard delete blocked when linked bookings exist under the recommended safeguard. | No cascade delete; no removal of booking snapshots; alternate safe handling is PENDING. | FR-MGR-006; NFR-REL-002 |
| P-PKG-06 | Platform package oversight | Admin only | Platform-wide; historical records preserved | `GET /api/v1/admin/packages`; `GET /api/v1/admin/packages/{packageId}`; `PATCH /api/v1/admin/packages/{packageId}`; `DELETE /api/v1/admin/packages/{packageId}` | Admin role from MongoDB; update/remove actions must not rewrite booking snapshots or cascade-delete history. | No Admin package-create endpoint is defined; no unconfirmed visibility policy; no historical record destruction. | FR-ADM-005; NFR-REL-002; SRS 8.11 PENDING |
| P-CAT-01 | List categories publicly | Public | No ownership requirement | `GET /api/v1/categories` | Backend query; no Admin-only fields. | No category creation/update/delete by non-Admin callers. | FR-PUB-002/004; FR-ADM-006 |
| P-CAT-02 | Category CRUD | Admin only | Platform-wide category records | `GET /api/v1/admin/categories`; `POST /api/v1/admin/categories`; `PATCH /api/v1/admin/categories/{categoryId}`; `DELETE /api/v1/admin/categories/{categoryId}` | Admin-only; delete blocked/safely handled when categories are referenced; no unique-name policy assumed. | Customer/Manager/Guest cannot manage categories; no cascade delete of package/booking history. | FR-ADM-006; NFR-REL-002 |
| P-BOOK-01 | Submit booking request | Customer only | `bookings.customerId` equals authenticated customer; manager derived from package | `POST /api/v1/bookings` | Backend loads package price; total = booking-time price × guest count; status starts `Pending`; progress `Not Applicable`; guest count validated. | Client price/total/status fields ignored or rejected; Guest/Manager/Admin cannot submit Customer bookings; no negotiation or price change. | FR-CUS-002/003; BR-BOOK-003/004; FR-DATA-002/003 |
| P-BOOK-02 | List own bookings | Customer only | `bookings.customerId` equals authenticated customer | `GET /api/v1/customers/me/bookings` | Ownership filter in backend query; status/progress/payment fields shown separately. | Cannot list another customer's bookings. | FR-CUS-004/006; NFR-SEC-004 |
| P-BOOK-03 | View role-scoped booking details | Customer owner; Manager owner; Admin | Customer `customerId`; Manager `managerId`; Admin platform-wide | `GET /api/v1/bookings/{bookingId}` | Load booking, then enforce role-specific ownership before returning required detail fields and attempt history. | Customer cannot view others' bookings; Manager cannot view other managers' bookings; route/presentation strategy is PENDING but access rules are fixed. | FR-CUS-004/006; FR-MGR-007; FR-ADM-007; SRS 8.5 |
| P-BOOK-04 | Cancel own Pending booking | Customer owner only | `bookings.customerId` equals authenticated customer | `POST /api/v1/bookings/{bookingId}/cancellation` | Revalidate ownership and `Pending` state at write time; success sets `Cancelled` + `Not Applicable`. | Cannot cancel another customer's booking; cannot cancel `Confirmed`/`Rejected`/`Cancelled`; no confirmed-booking cancellation, refund, penalty, or rescheduling policy. | FR-CUS-005; BR-STAT-006/007/008 |
| P-BOOK-05 | Accept or reject Pending booking | Catering Manager owner only | `bookings.managerId` equals authenticated manager | `POST /api/v1/bookings/{bookingId}/decision` | Revalidate ownership and `Pending` state; Accept sets `Confirmed` + `Not Started`; Reject sets `Rejected` + `Not Applicable`. | Cannot decide other managers' bookings; cannot decide non-Pending bookings; no price change or negotiation. | FR-MGR-007/008/009; BR-STAT-004/005 |
| P-BOOK-06 | Update event progress | Catering Manager owner only | `bookings.managerId` equals authenticated manager | `PATCH /api/v1/bookings/{bookingId}/event-progress` | Only `Confirmed` bookings; normal sequence `Not Started -> Preparation -> In Progress -> Completed`; completion only from `In Progress`. | No skipped, reverse, or exception transitions; no Customer/Admin progress update endpoint; no booking-status mutation through progress endpoint. | FR-MGR-010/011; BR-STAT-009/010 |
| P-BOOK-07 | Platform booking oversight | Admin only | Platform-wide | `GET /api/v1/admin/bookings` | Admin role from MongoDB; status/progress/payment filters separate. | No exceptional status-change endpoint is defined; no confirmed-booking cancellation or unapproved exception transition. | FR-ADM-007/009; SRS 8.2 PENDING |
| P-BOOK-08 | Exceptional booking transitions and confirmed-booking cancellation | Not defined | N/A | None | Detailed transition matrix and future exception permissions are PENDING. | Do not invent Admin/Manager/Customer exception endpoints or confirmed-booking cancellation rights. | BR-STAT-008; SRS 8.2 PENDING |
| P-PAY-01 | Initiate full payment | Customer owner only | `bookings.customerId` equals authenticated customer | `POST /api/v1/bookings/{bookingId}/payment-attempts` | Eligibility: `Confirmed` + `Completed` + no verified successful payment; amount from immutable snapshot; new `Pending` attempt with unique internal transaction ID. | No advance/down payment or partial payment; no client amount/status/paid field; Manager/Admin cannot initiate Customer payment. | FR-CUS-007; FR-PAY-001/002/003/004/005; BR-PAY-001/002/006 |
| P-PAY-02 | Client verification refresh | Customer owner only | Attempt belongs to authenticated customer | `POST /api/v1/payment-attempts/{attemptId}/verification` | Backend verifies with Stripe server-side mechanism, correlates internal ID/booking, and checks exact amount. | Redirect/callback/client success data never marks `Paid`; no Manager/Admin client verification endpoint is defined. | FR-PAY-006/007; BR-PAY-003/005 |
| P-PAY-03 | Receive Stripe verification input | Provider-authenticated webhook only | No user JWT; correlation via internal transaction ID/booking/amount | `POST /api/v1/webhooks/stripe` | Stripe signature verification mandatory; same verification/idempotency service; duplicate events idempotent. | Invalid signature rejected; webhook is not a separate “mark paid” path; no user may call it as a client endpoint. | FR-PAY-006/008; NFR-SEC-003; NFR-REL-001 |
| P-PAY-04 | View own payment history | Customer only | `paymentAttempts.customerId` equals authenticated customer | `GET /api/v1/customers/me/payment-attempts` | Ownership filter; failed attempts retained; attempt status distinct from booking outcome. | Cannot view another customer's attempts; no secret or provider credential exposure. | FR-CUS-008; FR-PAY-009; BR-PAY-009 |
| P-PAY-05 | View role-scoped attempt history/detail | Customer owner; Manager owner; Admin | Customer `customerId`; Manager `managerId`; Admin platform-wide | `GET /api/v1/bookings/{bookingId}/payment-attempts`; `GET /api/v1/payment-attempts/{attemptId}` | Role-scoped ownership before returning attempt records and verification summary. | Customer cannot view others' attempts; Manager cannot view other managers' attempts; no manual paid action available here. | FR-CUS-004/008; FR-MGR-012; FR-ADM-008 |
| P-PAY-06 | Monitor all transactions | Admin only | Platform-wide | `GET /api/v1/admin/payment-attempts` | Admin role from MongoDB; failed attempts excluded from Revenue Received; `Refunded` is display/monitoring only. | Admin cannot mark Paid, initiate payment, or start a refund workflow. | FR-ADM-008/009; BR-PAY-014; SRS 8.6 PENDING |
| P-PAY-07 | Manually mark booking/attempt paid | Forbidden for all client roles | N/A | None | Payment state changes only through backend-verified processing. | Customer, Manager, and Admin manual paid endpoints are forbidden; unverified callback/redirect is forbidden. | FR-MGR-014; BR-PAY-003/005/013; NFR-SEC-003 |
| P-PAY-08 | Refund initiation / approval | Not defined | N/A | None | Only `Refunded` status monitoring/display is represented; workflow/authority is PENDING. | No refund endpoint, approval action, or invented refund policy in MVP. | BR-PAY-014; SRS 8.6 PENDING |
| P-REV-01 | Submit a review | Customer owner only | `reviews.bookingId` owned by authenticated customer | `POST /api/v1/bookings/{bookingId}/reviews` | Own booking with `eventProgress = Completed`; integer rating 1-5 required; text optional; one review per booking; payment not required. | Cannot review another customer's booking, incomplete booking, or the same booking twice; Manager/Admin/Guest cannot submit Customer reviews. | FR-CUS-010; BR-REV-001..004 |
| P-REV-02 | View, edit, delete, moderate, or change review visibility | Not defined | N/A | None | Core creation is confirmed; edit/delete/moderation/visibility rules are PENDING. | Do not implement unconfirmed review moderation, deletion, visibility, or extra-field behavior. | BR-REV-004; SRS 8.7 PENDING |
| P-NOT-01 | View own notification history | Customer only | `notifications.customerId` equals authenticated customer | `GET /api/v1/notifications` | Ownership filter in backend query; both `Read` and `Unread` viewable. | Cannot view another customer's notifications; Manager/Admin notification-history endpoints are not defined. | FR-UX-005/007; BR-NOTIF-003/004 |
| P-NOT-02 | Mark own notification as Read | Customer owner only | `notifications.customerId` equals authenticated customer | `PATCH /api/v1/notifications/{notificationId}` | Only `Read` transition confirmed; ownership revalidated; `readAt` set on transition. | Cannot mark others' notifications; no custom status, delete, or bulk-update endpoint defined. | FR-UX-006/007; BR-NOTIF-002/003/004 |
| P-NOT-03 | Create notifications | System-only | Target customer is the affected booking owner | No client endpoint | Express creates notifications only for five confirmed events; new records start `Unread`. | No client-triggered arbitrary notification creation; no events beyond the confirmed five. | FR-UX-005/006; BR-NOTIF-001/002; SRS 8.8 |
| P-NOT-04 | Email or SMS notifications | Out of MVP | N/A | None | No email/SMS requirement in MVP. | No email/SMS notification endpoint or workflow is defined. | BR-NOTIF-005; SRS 8.8 scope note |
| P-ANL-01 | View customer dashboard | Customer only | Aggregations scoped to `customerId` | `GET /api/v1/customers/me/dashboard` | Backend aggregation; paid totals from verified successful payments only. | Cannot see another customer's metrics. | FR-CUS-001; FR-ANL-001; NFR-PERF-002 |
| P-ANL-02 | View manager dashboard | Catering Manager only | Aggregations scoped to `managerId` | `GET /api/v1/managers/me/dashboard` | Backend aggregation; failed attempts excluded from Revenue Received; awaiting payment shown separately. | Cannot see another manager's business metrics. | FR-MGR-001; FR-ANL-001/002; NFR-PERF-002 |
| P-ANL-03 | View platform dashboard | Admin only | Platform-wide aggregations | `GET /api/v1/admin/dashboard` | Backend aggregation; verified-success definition for revenue. | Non-Admin cannot access platform metrics; unverified payments not counted. | FR-ADM-001; FR-ANL-001/002; NFR-PERF-002 |
| P-AI-01 | Use AI chat assistant | PENDING: Customer-only or public Guest access must be confirmed. No Manager/Admin access is confirmed. | Scope PENDING; data context must come from actual platform data | `POST /api/v1/ai/chat` | Apply the finally approved access scope; validate messages; backend retrieves real MongoDB data and calls Gemini server-side. | Do not assume Guest or Manager/Admin access before confirmation; no invented prices/availability; no API-key exposure. | FR-AI-001..004; NFR-SEC-002; SRS AI scope PENDING in API doc |
| P-AI-02 | Protect AI provider and data boundary | System-only | Server-side provider call | `POST /api/v1/ai/chat` | Gemini keys server-side; responses grounded in actual platform data; safe upstream error handling; rate limiting recommended. | No client-side Gemini key; no fabricated package data; no unauthenticated assumption until scope is confirmed. | FR-AI-003/004; NFR-SEC-002; NFR-REL-003 |

## 6. Resource Ownership Matrix

Indexes support scoped queries but do not enforce authorization. Ownership checks must be applied in backend query construction and revalidated in services before writes.

| Resource | Ownership / Authority Fields | Customer Scope | Catering Manager Scope | Admin Scope | Backend Enforcement | Explicitly Forbidden | PENDING / Notes |
|---|---|---|---|---|---|---|---|
| User identity and profile | `users._id`, `users.role` | Own profile only | Own personal/business profile | Platform user list/detail and authorized role actions | Load current role from MongoDB; ownership from auth context; ignore client role | Self-role change; editing another profile; client role payload | Exact Better Auth user collection/field alignment is version-dependent. |
| `managerAccessRequests` | `userId`, `status`, `review.decidedBy` | Submit own request only; no decision | No access | List, view, approve/reject | Customer role on submit; Admin role on decision; decision metadata from Admin | Self-approval, Manager review, role grant on submission | Form fields/documents/criteria/timeline PENDING (SRS 8.3). |
| `categories` | `categories._id` | Public read | Public read | Full CRUD | Admin-only writes; deletion safeguards when referenced | Non-Admin writes; cascade delete | None. |
| `packages` and embedded `menuItems` | `packages.managerId` | Public read | Create/read/update/delete own only | Platform read/update/delete; no create endpoint defined | Ownership filter for manager routes; snapshots preserved on update/delete | Other-manager package management; unconfirmed visibility policy; per-booking price change | Visibility/activation/booking availability PENDING (SRS 8.11). |
| `bookings` | `customerId`, `managerId`, `bookingStatus`, `eventProgress` | Create; list/view own; cancel own `Pending` | List/view own-package bookings; decide own `Pending`; update allowed progress | Platform-wide list/view only | Role-specific ownership before read/write; state rechecked at write time | Others' bookings; confirmed-booking cancellation; exception transitions | Detailed transition matrix PENDING (SRS 8.2). Booking-detail route/presentation PENDING (SRS 8.5). |
| Booking price snapshot and total | `pricingSnapshot`, `guestCount`, `totalAmount` on `bookings` | Read-only after creation | Read-only; no override | Read-only via booking views | Backend calculates at creation; immutable for existing bookings | Client or manager price/total changes; negotiation; partial amount | None. |
| `paymentAttempts` | `customerId`, `managerId`, `internalTransactionId`, `attemptStatus` | Initiate/verify/view own only | View own-bookings attempts only | Platform-wide monitoring only | Ownership filter; server-side Stripe verification; unique internal ID; idempotent duplicates | Manual Paid; retry after success; other users' attempts; refund initiation | Identifier field names/response shape PENDING (SRS 8.10); refund workflow PENDING (SRS 8.6). |
| `reviews` | `bookingId` unique, `customerId` | Create for own completed booking | No client permission | No moderation endpoint defined | Ownership + Completed eligibility + rating 1-5 + uniqueness | Other bookings; duplicate review; unconfirmed moderation/visibility | Edit/delete/moderation/visibility PENDING (SRS 8.7). |
| `notifications` | `customerId`, `readState`, `readAt` | View own; mark own `Read` | No client permission | No client permission | Ownership filter; system-only creation for five events; `Unread` default | Other customers' notifications; arbitrary creation; email/SMS | None. |
| Dashboard aggregations | `customerId` / `managerId` / platform scope | Customer-scoped | Manager-scoped | Platform-wide | Backend aggregation only; verified-success revenue definition | Cross-scope metrics; counting failed attempts as revenue | Currency formatting/settlement PENDING (SRS 8.9). |
| AI chat context | Approved access scope; actual platform data | PENDING access scope | Not confirmed | Not confirmed | Server-side data retrieval and Gemini call; no secret exposure | Assuming unconfirmed access; fabricated data | Access scope/schema PENDING. |

## 7. API Authorization Mapping

The 55 Express-owned endpoints in `docs/07-api-documentation.md` are mapped below. Better Auth-managed `/api/auth/*` flows are listed by boundary and are not reimplemented by Express.

### 7.1 Express-Owned Authentication Context

| Endpoint | Allowed Role(s) | Ownership Requirement | Backend Enforcement | Explicitly Forbidden | Traceability |
|---|---|---|---|---|---|
| `GET /api/v1/me` | Customer, Catering Manager, Admin | Self identity only | Verified JWT; current role from MongoDB | Role mutation via `me` | FR-AUTH-006/008 |
| `POST /api/v1/manager-access-requests` | Customer only | Requester equals authenticated user | Customer role required; backend sets requester | Immediate role grant; self-approval | FR-CUS-011; BR-AUTH-004 |

### 7.2 Public Endpoints

| Endpoint | Allowed Role(s) | Ownership Requirement | Backend Enforcement | Explicitly Forbidden | Traceability |
|---|---|---|---|---|---|
| `GET /api/v1/categories` | Public | None | Backend query; no Admin-only fields | Non-Admin category writes | FR-PUB-002/004 |
| `GET /api/v1/packages` | Public | None | Backend search/filter/sort/pagination | Frontend-only authoritative filtering; unconfirmed visibility policy | FR-PUB-004/005 |
| `GET /api/v1/packages/featured` | Public | None | Stored featured marker/equivalent | Unconfirmed visibility assumptions | FR-PUB-003 |
| `GET /api/v1/packages/{packageId}` | Public | None | Valid package reference; embedded menu returned | Admin-only field exposure; testimonial endpoint | FR-PUB-006 |

### 7.3 Customer and Shared Role-Scoped Endpoints

| Endpoint | Allowed Role(s) | Ownership Requirement | Backend Enforcement | Explicitly Forbidden | Traceability |
|---|---|---|---|---|---|
| `GET /api/v1/customers/me/dashboard` | Customer only | `customerId` | Scoped aggregation; verified payments only | Cross-customer metrics | FR-CUS-001 |
| `GET /api/v1/customers/me/profile` | Customer only | Self | Own profile read | Other profiles | FR-CUS-009 |
| `PATCH /api/v1/customers/me/profile` | Customer only | Self | Allowed-field allowlist | Role/price/payment fields | FR-CUS-009; BR-AUTH-003 |
| `POST /api/v1/bookings` | Customer only | Customer from auth; manager from package | Backend price snapshot and total | Client price/total/status; negotiation | FR-CUS-002/003; BR-BOOK-003/004 |
| `GET /api/v1/customers/me/bookings` | Customer only | `customerId` | Ownership-filtered query | Other customers' bookings | FR-CUS-004 |
| `GET /api/v1/bookings/{bookingId}` | Customer owner; Manager owner; Admin | Customer `customerId`, Manager `managerId`, Admin all | Role-scoped ownership before detail response | Customer/Manager cross-owner access | FR-CUS-004/006; FR-MGR-007; FR-ADM-007 |
| `POST /api/v1/bookings/{bookingId}/cancellation` | Customer owner only | `customerId` and `Pending` state | Ownership + state revalidation | Confirmed-booking cancellation; other-owner cancellation | FR-CUS-005; BR-STAT-006/008 |
| `POST /api/v1/bookings/{bookingId}/payment-attempts` | Customer owner only | `customerId` and eligibility | Confirmed + Completed + no verified success; snapshot amount | Partial/advance payment; client amount; Manager/Admin initiation | FR-CUS-007; BR-PAY-001/002 |
| `GET /api/v1/customers/me/payment-attempts` | Customer only | `customerId` | Ownership-filtered query | Other customers' attempts | FR-CUS-008 |
| `GET /api/v1/bookings/{bookingId}/payment-attempts` | Customer owner; Manager owner; Admin | Customer `customerId`, Manager `managerId`, Admin all | Role-scoped ownership | Cross-owner attempt history | FR-CUS-008; FR-MGR-012 |
| `GET /api/v1/payment-attempts/{attemptId}` | Customer owner; Manager owner; Admin | Customer `customerId`, Manager `managerId`, Admin all | Role-scoped ownership; no secrets returned | Cross-owner attempt detail; manual paid action | FR-CUS-008; FR-MGR-012; FR-ADM-008 |
| `POST /api/v1/payment-attempts/{attemptId}/verification` | Customer owner only | Attempt `customerId` | Backend Stripe verification + amount/booking correlation | Callback-only success; client-supplied success data | FR-PAY-006/007; BR-PAY-005 |
| `POST /api/v1/bookings/{bookingId}/reviews` | Customer owner only | Booking `customerId` and `Completed` | Rating 1-5; text optional; unique `bookingId` | Duplicate/ineligible review; other-owner review | FR-CUS-010; BR-REV-001..004 |
| `GET /api/v1/notifications` | Customer only | `customerId` | Ownership-filtered query | Other customers' notifications | FR-UX-005/007 |
| `PATCH /api/v1/notifications/{notificationId}` | Customer owner only | `customerId` | Only `Read` transition; ownership revalidated | Other-owner modification | FR-UX-006/007; BR-NOTIF-004 |

### 7.4 Manager Endpoints

| Endpoint | Allowed Role(s) | Ownership Requirement | Backend Enforcement | Explicitly Forbidden | Traceability |
|---|---|---|---|---|---|
| `GET /api/v1/managers/me/dashboard` | Catering Manager only | `managerId` | Scoped aggregation; verified revenue | Other-manager metrics | FR-MGR-001; FR-ANL-001/002 |
| `GET /api/v1/managers/me/profile` | Catering Manager only | Self | Own profile/business profile read | Other profiles | FR-MGR-013 |
| `PATCH /api/v1/managers/me/profile` | Catering Manager only | Self | Allowed-field allowlist | Role/price/payment fields | FR-MGR-013; BR-AUTH-003 |
| `GET /api/v1/managers/me/packages` | Catering Manager only | `managerId` | Ownership-filtered query | Other-manager packages | FR-MGR-004 |
| `POST /api/v1/managers/me/packages` | Catering Manager only | Owner from auth context | Embedded menu; fixed price per person | Client-supplied owner; separate menu CRUD | FR-MGR-002/003 |
| `GET /api/v1/managers/me/packages/{packageId}` | Catering Manager owner only | `managerId` | Ownership before detail | Other-manager package | FR-MGR-004 |
| `PATCH /api/v1/managers/me/packages/{packageId}` | Catering Manager owner only | `managerId` | Ownership; future-only price changes | Existing booking total change; negotiation | FR-MGR-005/009; BR-BOOK-005 |
| `DELETE /api/v1/managers/me/packages/{packageId}` | Catering Manager owner only | `managerId` | Blocked/safely handled with linked bookings | Cascade delete; history loss | FR-MGR-006; NFR-REL-002 |
| `GET /api/v1/managers/me/bookings` | Catering Manager only | `managerId` | Ownership-filtered query | Other-manager bookings | FR-MGR-007/010 |
| `POST /api/v1/bookings/{bookingId}/decision` | Catering Manager owner only | `managerId` and `Pending` | Ownership + state revalidation; confirmed decision effects | Non-owner decision; non-Pending decision; price change | FR-MGR-008/009; BR-STAT-004/005 |
| `PATCH /api/v1/bookings/{bookingId}/event-progress` | Catering Manager owner only | `managerId` and `Confirmed` | Allowed normal sequence only | Skipped/reverse/exception transitions; status mutation | FR-MGR-010/011; BR-STAT-009/010 |
| `GET /api/v1/managers/me/payment-attempts` | Catering Manager only | `managerId` | Ownership-filtered query | Manual paid action; other-manager revenue | FR-MGR-012/014 |

### 7.5 Admin Endpoints

| Endpoint | Allowed Role(s) | Ownership Requirement | Backend Enforcement | Explicitly Forbidden | Traceability |
|---|---|---|---|---|---|
| `GET /api/v1/admin/dashboard` | Admin only | Platform-wide | Admin role from MongoDB; verified revenue | Non-Admin access | FR-ADM-001 |
| `GET /api/v1/admin/customers` | Admin only | Platform-wide | Admin role; no auth secrets returned | Non-Admin access | FR-ADM-003 |
| `GET /api/v1/admin/customers/{userId}` | Admin only | Platform-wide | Admin role; customer detail + booking summary | Non-Admin access | FR-ADM-003 |
| `GET /api/v1/admin/managers` | Admin only | Platform-wide | Admin role | Non-Admin access | FR-ADM-002 |
| `GET /api/v1/admin/managers/{userId}` | Admin only | Platform-wide | Admin role | Non-Admin access | FR-ADM-002 |
| `PATCH /api/v1/admin/managers/{userId}` | Admin only | Target manager record | Admin role; activation semantics PENDING | Non-Admin activation; assumed session/JWT effect | FR-ADM-002 |
| `GET /api/v1/admin/manager-access-requests` | Admin only | Platform-wide | Admin role | Non-Admin review | FR-ADM-002 |
| `GET /api/v1/admin/manager-access-requests/{requestId}` | Admin only | Platform-wide | Admin role; extra fields PENDING | Non-Admin review | FR-ADM-002 |
| `PATCH /api/v1/admin/manager-access-requests/{requestId}` | Admin only | Request decision attributed to Admin | Admin role; conflict on already decided | Self-approval; Customer/Manager decision | FR-ADM-002/004; BR-AUTH-005 |
| `PATCH /api/v1/admin/users/{userId}/role` | Admin only | Target user record | Admin role; Manager grants should follow request workflow | Self-role change; client role payload; unconfirmed Admin-role safeguards | FR-ADM-004; BR-AUTH-003 |
| `GET /api/v1/admin/categories` | Admin only | Platform-wide | Admin role | Non-Admin access | FR-ADM-006 |
| `POST /api/v1/admin/categories` | Admin only | Platform-wide | Admin role | Non-Admin creation | FR-ADM-006 |
| `PATCH /api/v1/admin/categories/{categoryId}` | Admin only | Platform-wide | Admin role; validate references | Non-Admin update | FR-ADM-006 |
| `DELETE /api/v1/admin/categories/{categoryId}` | Admin only | Platform-wide | Admin role; no cascade delete | History destruction | FR-ADM-006; NFR-REL-002 |
| `GET /api/v1/admin/packages` | Admin only | Platform-wide | Admin role | Non-Admin access | FR-ADM-005 |
| `GET /api/v1/admin/packages/{packageId}` | Admin only | Platform-wide | Admin role | Non-Admin access | FR-ADM-005 |
| `PATCH /api/v1/admin/packages/{packageId}` | Admin only | Platform-wide | Admin role; snapshots unchanged; visibility PENDING | Unconfirmed visibility policy; snapshot rewrite | FR-ADM-005; SRS 8.11 PENDING |
| `DELETE /api/v1/admin/packages/{packageId}` | Admin only | Platform-wide | Admin role; booking history preserved | Cascade delete | FR-ADM-005; NFR-REL-002 |
| `GET /api/v1/admin/bookings` | Admin only | Platform-wide | Admin role; separate status/payment filters | Exception transition endpoint; confirmed-booking cancellation | FR-ADM-007; SRS 8.2 PENDING |
| `GET /api/v1/admin/payment-attempts` | Admin only | Platform-wide | Admin role; failed attempts excluded from revenue | Manual Paid; refund initiation | FR-ADM-008/009; SRS 8.6 PENDING |

### 7.6 Provider and AI Endpoints

| Endpoint | Allowed Role(s) | Ownership Requirement | Backend Enforcement | Explicitly Forbidden | Traceability |
|---|---|---|---|---|---|
| `POST /api/v1/webhooks/stripe` | Stripe provider only; signature-authenticated | Correlation via internal transaction ID, booking, amount | Signature verification; same verification/idempotency service | User JWT as authority; separate mark-paid path | FR-PAY-006/008; NFR-SEC-003 |
| `POST /api/v1/ai/chat` | PENDING: Customer-only or public Guest; no Manager/Admin access confirmed | Scope PENDING; data from actual platform records | Approved scope check; server-side Gemini call; grounded references | Key exposure; fabricated data; assumed access | FR-AI-001..004; NFR-SEC-002 |

## 8. Important Denial Cases

Error codes follow `docs/07-api-documentation.md`. Where the project has not decided whether to reveal resource existence, the exact policy is marked PENDING.

| Scenario | Expected Handling | Notes |
|---|---|---|
| Guest calls a protected `/api/v1/*` endpoint without a JWT | `401 UNAUTHORIZED` | No identity context; frontend redirect is not enforcement. |
| Invalid, expired, or malformed JWT | `401 UNAUTHORIZED` | Express verifies signature via JWKS and validates issuer, audience, expiration. |
| Valid JWT but wrong registered role for the endpoint | `403 FORBIDDEN` | Role is from MongoDB, not the JWT claim alone. |
| Customer requests another customer's booking, attempt, review context, notification, or profile | `403 FORBIDDEN` or `404 NOT_FOUND` | Ownership is denied server-side. Exact reveal-vs-hide response policy is **PENDING**. |
| Manager requests another manager's package, booking, or payment view | `403 FORBIDDEN` or `404 NOT_FOUND` | `managerId` ownership check. Exact response policy is **PENDING**. |
| Customer cancels own non-`Pending` booking | `409 CONFLICT` | Ownership may pass; state check fails. No confirmed-booking cancellation. |
| Manager decides a booking that is not `Pending` | `409 CONFLICT` | Ownership may pass; state check fails. |
| Manager skips/reverses event progress or completes from `Not Started`/`Preparation` | `409 CONFLICT` | Only normal sequence is confirmed. |
| Payment initiation before `Confirmed` + `Completed` or after a verified success | `409 CONFLICT` | Full payment only; no partial/advance payment. |
| Client sends `role`, price, total, amount, statuses, or `paid` | Ignored or rejected with a validation/authorization error | Exact status code for rejected privileged fields is **PENDING**; value is never trusted. |
| Duplicate webhook/verification input after success | Safe success/no-op; no new payment | Idempotency required. |
| Stripe webhook with invalid signature | `400 BAD_REQUEST` | Provider-authenticated endpoint; no user JWT. |
| AI chat before access scope is confirmed | **PENDING** | Do not assume Guest, Manager, or Admin allowance; apply the approved scope before release. |
| Missing/invalid sort, filter, pagination, rating, guest count, or enum value | `422 VALIDATION_ERROR` | Backend validation is authoritative. |
| Rate limit exceeded on auth flows, AI chat, or payment initiation | `429 RATE_LIMITED` | Exact limits/windows are **PENDING**. |

## 9. Security and Privilege-Escalation Prevention Notes

- Use the order: `authenticate (Bearer JWT via JWKS) -> authorizeRole (current MongoDB role) -> validateRequest -> ownership check -> controller/service`.
- Reapply ownership checks inside services for bookings, packages, payment attempts, reviews, notifications, and profiles; indexes only support queries.
- Reload `users.role` from MongoDB on every protected request. Stale JWT role claims must not grant or revoke access by themselves.
- Never trust client-supplied ownership keys (`customerId`, `managerId`) or privileged fields (`role`, price, total, amount, statuses, `paid`).
- Treat UI route guards as UX only; direct API calls must still be denied.
- Do not expose the Better Auth Bearer plugin as a replacement for JWT verification. Keep primary session and JWT concerns distinct.
- Manager role grants must flow through the Admin-controlled request/approval process; rejected requests leave the user as `Customer`.
- Admin role assignment remains restricted to authorized Admin operations; additional safeguards beyond Admin-only restriction are PENDING.
- Managers cannot modify booking snapshots or totals, negotiate prices, or mark payments paid.
- No role has a manual paid endpoint. Payment state changes only after backend Stripe verification; redirects and callbacks are untrusted.
- Stripe webhook signatures are mandatory; webhook processing shares verification/idempotency logic with client verification.
- Review creation requires own `Completed` booking and one-review-per-booking uniqueness. Edit/delete/moderation/visibility behavior is PENDING.
- Notifications are created only by backend services for the five confirmed events and start `Unread`; customers read/mark only their own.
- Secrets (Stripe, Gemini, Better Auth, MongoDB, JWT config) remain server-side and are never returned by endpoints.
- Rate limiting is recommended for auth flows, AI chat, and payment initiation; exact values are PENDING.
- Deletion safeguards preserve historical booking/package/payment/review/notification records; no cascade delete is assumed.

## 10. Pending Decisions and Unresolved Details

| Item | Status | Authorization Impact |
|---|---|---|
| SRS 8.1 quotation terminology/artifact | PENDING | No quotation endpoint, negotiation field, or price-change permission. |
| SRS 8.2 detailed transition matrix / exception handling | PENDING | Only confirmed decision, cancellation, and progress permissions exist; no confirmed-booking cancellation or exception endpoint. |
| SRS 8.3 Manager-request form fields, documents, criteria, timeline, audit | PENDING | Submission/approval roles are confirmed; request payload beyond baseline metadata is undefined. |
| SRS 8.5 booking-details route/presentation | PENDING implementation decision | Access rules and required details are fixed; shared vs role-specific UI route is unresolved. |
| SRS 8.6 refund workflow/authority | PENDING | `Refunded` display/monitoring only; no refund initiation or approval permission. |
| SRS 8.7 review edit/delete/moderation/visibility | PENDING | Only review creation is defined. |
| SRS 8.9 currency formatting / Stripe settlement support | PENDING | Display/reporting detail only; BDT is display currency and live Stripe eligibility is not assumed. |
| SRS 8.10 identifier names and Stripe response shape | PENDING | Internal transaction ID concept is confirmed; exact wire field names/payload shape unresolved. |
| SRS 8.11 package visibility/activation/availability | PENDING | No visibility-state values or who-changes-them policy is implemented. |
| Better Auth route names, token mechanism, JWKS config | PENDING version-dependent | Express verification boundary is fixed; exact paths/config must be verified. |
| Cross-owner `403` vs `404` response policy | PENDING | Ownership denial is mandatory; reveal-vs-hide behavior is unresolved. |
| Manager activation semantics / session and JWT effect | PENDING implementation detail | Admin activation endpoint exists; exact effect on active sessions is to verify. |
| Admin-role assignment safeguards beyond Admin-only restriction | PENDING | Do not invent extra approval rules; preserve Admin-only restriction. |
| Stripe integration flow and initiation response descriptor | PENDING | Authorization rules are fixed; returned payment descriptor shape is unresolved. |
| Pagination defaults/maxima and rate-limit values | PENDING | Conventions exist; numeric policy unresolved. |
| AI chat access scope and message schema | PENDING | Do not assume Guest, Manager, or Admin access before confirmation. |
| Testimonials data source | PENDING | No MVP testimonial endpoint or permission. |

## 11. SRS / FR / BR Traceability

| Authorization Area | SRS / FR | Business Rules | NFR / Other |
|---|---|---|---|
| Roles, registration, session, JWT/RBAC, role governance | FR-AUTH-001..009, FR-CUS-011, FR-ADM-002/004, FR-PUB-008 | BR-AUTH-001..005 | NFR-SEC-001/003/004/005/006, NFR-REL-004 |
| Public package/category browsing | FR-PUB-002..006 | BR-BOOK-001/002 | NFR-PERF-001, SRS 8.11 PENDING |
| Package and category management | FR-MGR-002..006/009, FR-ADM-005/006 | BR-BOOK-001..005 | NFR-REL-002 |
| Booking creation, viewing, cancellation, decisions, progress | FR-CUS-002..006, FR-MGR-007/008/010/011, FR-ADM-007 | BR-BOOK-003/004/005, BR-STAT-001..010 | NFR-SEC-004, SRS 8.2/8.5 PENDING |
| Payment initiation, verification, history, monitoring | FR-CUS-007/008, FR-MGR-012/014, FR-ADM-008/009, FR-PAY-001..010, FR-DATA-003/004 | BR-PAY-001..014, BR-PLAT-003/004 | NFR-SEC-003, NFR-REL-001/005, SRS 8.6/8.9/8.10 PENDING |
| Reviews | FR-CUS-010 | BR-REV-001..004 | SRS 8.7 PENDING |
| Notifications | FR-UX-005..007 | BR-NOTIF-001..005 | SRS 8.8 resolved scope |
| Dashboards and analytics | FR-CUS-001, FR-MGR-001, FR-ADM-001, FR-ANL-001/002 | BR-PAY-009/011 | NFR-PERF-002 |
| AI chatbot | FR-AI-001..004 | Confirmed no fabricated data rule in SRS FR-AI-003 | NFR-SEC-002, NFR-REL-003 |
| API contract alignment | FR-DATA-001..004 | All ownership/status rules above | NFR-MAI-001/002, `docs/07-api-documentation.md` |

## 12. Contract Validation Checklist

- [x] Four actors defined: Guest, Customer, Catering Manager, Admin.
- [x] Role-permission matrix includes auth/profile, packages, categories, bookings, progress, payments, reviews, notifications, manager access, dashboards, and AI.
- [x] Resource ownership matrix maps owner keys and role scopes.
- [x] All 55 Express endpoints from `docs/07-api-documentation.md` are authorization-mapped.
- [x] Frontend protection is explicitly non-authoritative; Express RBAC/ownership is mandatory.
- [x] JWT JWKS verification and MongoDB-current-role authority are preserved.
- [x] Self role assignment, cross-user access, price manipulation, manual paid, confirmed-booking cancellation, and unapproved refund actions are forbidden.
- [x] Denial cases include 401, 403, 404, 409, 422, 429, 400, and PENDING response policy.
- [x] Unresolved SRS decisions remain PENDING; no new business rule introduced.
- [x] SRS/FR/BR/NFR traceability provided.
