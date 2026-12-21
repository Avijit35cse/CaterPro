# 07 - API Documentation

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro - Catering Service Management Platform |
| Document Title | REST API Documentation |
| Version | 0.1 (Draft) |
| Status | Draft - implementation-ready MVP API contract |
| Source Basis | `docs/01-project-overview.md`, `docs/02-srs.md`, `docs/03-user-stories.md`, `docs/04-business-rules.md`, `docs/05-system-architecture.md`, `docs/06-database-design.md` |
| Scope | MVP REST API conventions, endpoint contracts, authorization boundaries, validation/ownership rules, error format, payment verification rules, and SRS traceability. |

## 2. Purpose and Scope

This document defines the CaterPro MVP REST API contract for the Next.js client, Express backend, Better Auth integration, Stripe payment integration, and Gemini-backed AI assistant.

It follows the approved architecture and database design:

- Better Auth owns primary sessions and auth flows.
- The Better Auth JWT plugin provides JWTs for Express API requests.
- Express verifies JWTs through Better Auth JWKS and loads the current user role from MongoDB.
- Express remains authoritative for RBAC, ownership, validation, business rules, Stripe verification, and AI orchestration.
- Stripe and Gemini secrets remain server-side.

This document does **not** define application code, new business policies, unsupported features, or unapproved refund/quotation workflows.

### 2.1 Contract Labels

- **Confirmed:** Required by SRS, business rules, architecture, or database design.
- **Technical Recommendation:** Implementation-oriented contract detail that supports confirmed requirements without changing policy.
- **PENDING:** Unresolved detail; must not be treated as final behavior.
- **Better Auth-managed:** Implemented by Better Auth; exact route/method/configuration is version-dependent.

## 3. API Conventions

### 3.1 Base Paths

| Surface | Base Path | Label | Notes |
|---|---|---|---|
| Application REST API | `/api/v1` | Technical Recommendation | Versioned base path for all Express-owned endpoints in this document. Exact versioning strategy is a technical decision to confirm. |
| Better Auth | `/api/auth` | Better Auth-managed | Exact mount path, route names, and token retrieval mechanism must be verified against the selected Better Auth version. |
| Stripe webhook receiver | `/api/v1/webhooks/stripe` | Technical Recommendation | Provider-authenticated endpoint; no user JWT. Exact path is implementation detail. |

All production traffic SHALL use HTTPS.

### 3.2 JSON Format and Naming

- Request/response content type: `application/json; charset=utf-8`.
- Field and query parameter names: `camelCase`.
- Resource paths: plural nouns where possible; nested paths limited to one relationship level, e.g. `/bookings/{bookingId}/payment-attempts`.
- MongoDB identifiers are represented as strings in JSON even though stored as `ObjectId`.
- Dates/times are ISO 8601 UTC strings in JSON.
- Amounts are returned as strings or numeric decimal-compatible values; exact JSON money serialization is **PENDING** because localization/formatting details remain unresolved.
- Identifier field names shown below (`internalTransactionId`, `stripeIdentifier`) are logical API names aligned with the database design; exact internal/Stripe wire field names and verification response shape remain **PENDING (SRS 8.10)**.
- No secrets, tokens, API keys, password hashes, or provider credentials are returned.

### 3.3 Pagination, Filtering, Sorting, and Search

- List endpoints accept `page` (integer >= 1) and `limit` (integer within configured maximum). Default and maximum values are **PENDING**.
- List responses include:
  - `meta.pagination.page`
  - `meta.pagination.limit`
  - `meta.pagination.total`
  - `meta.pagination.totalPages`
- Search/filter/sort MUST be executed by backend MongoDB queries or aggregation pipelines, not frontend-only filtering.
- `search` is a text query where supported.
- `sort` values MUST be from an allowlist per endpoint; unknown values return `422 VALIDATION_ERROR`.
- Unknown query parameters MUST be rejected with `422 VALIDATION_ERROR` to avoid silent client mistakes.
- Public package visibility/activation/booking-availability filters are **PENDING (SRS 8.11)** and MUST NOT be applied as policy.

### 3.4 Success Response Structure

Successful responses use:

```text
{
  "success": true,
  "data": { ... },
  "meta": { ... }
}
```

- `201 Created` responses SHOULD include a `Location` header pointing to the created resource where a canonical detail route exists.
- `204 No Content` responses have no body.
- `meta` is optional except where pagination or summary metadata is required.

### 3.5 Error Response Structure

All errors use:

```text
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable, non-sensitive explanation.",
    "details": [
      { "field": "guestCount", "message": "Must be a positive integer." }
    ],
    "requestId": "req_..."
  }
}
```

Invalid or unsupported query, filter, sort, or pagination options return HTTP `422` with error code `VALIDATION_ERROR`.

| HTTP Status | Code | Meaning |
|---:|---|---|
| 400 | `BAD_REQUEST` | Malformed request syntax or invalid JSON; not used for field or query-option validation failures. |
| 401 | `UNAUTHORIZED` | Missing, invalid, or expired JWT. |
| 403 | `FORBIDDEN` | Role or ownership check failed. |
| 404 | `NOT_FOUND` | Resource does not exist or is unavailable. |
| 409 | `CONFLICT` | Request conflicts with current state, e.g., cancelling a non-Pending booking or paying after verified success. |
| 422 | `VALIDATION_ERROR` | Field-level validation failure, including invalid or unsupported query, filter, sort, or pagination options; all known field errors are returned together. |
| 429 | `RATE_LIMITED` | Rate limit exceeded. Rate-limit headers are included. |
| 502 / 503 | `UPSTREAM_ERROR` | Stripe/Gemini/Better Auth upstream failure or timeout. |
| 500 | `INTERNAL_ERROR` | Unexpected server failure; no stack trace or secret is exposed. |

## 4. Authentication and Better Auth Boundaries

### 4.1 Confirmed Authentication Flow

1. Better Auth handles registration, email/password login, Google authentication, logout, session persistence, and primary session management.
2. The Better Auth JWT plugin and client plugin provide JWTs separately from the primary session.
3. The client sends protected API requests with `Authorization: Bearer <token>`.
4. Express verifies the JWT signature via the Better Auth JWKS endpoint and validates issuer, audience, and expiration.
5. Express loads the current user/role from MongoDB and performs RBAC and resource-ownership checks.
6. JWT role claims are not the sole authorization source.
7. The Better Auth Bearer plugin MUST NOT be used as a substitute for JWT verification.

### 4.2 Better Auth-Managed Operations

The following operations belong to Better Auth and are **not reimplemented** by Express. Exact route names, methods, headers, and configuration values are **PENDING / version-dependent**.

| Operation | Boundary | Inputs | Result | Application Notes | FR |
|---|---|---|---|---|---|
| Customer registration | `/api/auth/*` | Name, email, password, permitted profile information | Created account/session | Default role `Customer`; no role field accepted from client; unique email and password validation enforced. | FR-AUTH-001, FR-AUTH-004 |
| Email/password login | `/api/auth/*` | Email, password | Authenticated session | Better Auth validates credentials. | FR-AUTH-002 |
| Google sign-up/login | `/api/auth/*` | Google OAuth flow | Authenticated session/account link | New social accounts default to `Customer`. | FR-AUTH-003 |
| Session restore/logout | `/api/auth/*` | Session cookie/token context | Restored or cleared session | JWT does not replace primary session. | FR-AUTH-005 |
| JWT token retrieval | `/api/auth/*` | Authenticated Better Auth context/short-lived header as documented by installed version | JWT for Express API | Exact mechanism is PENDING; use documented Better Auth JWT plugin token flow. | FR-AUTH-008 |
| JWKS publication | `/api/auth/*` | None | Public signing keys | Express fetches JWKS for signature verification; exact endpoint/config PENDING. | FR-AUTH-008 |

### 4.3 Express-Owned Authentication Context Endpoints

| Method & Route | Purpose | Auth & Role | Request | Success Response | Possible Errors | Ownership / Validation Rules | FR |
|---|---|---|---|---|---|---|---|
| `GET /api/v1/me` | Return current identity and role context for role-aware UI/API use. | Any registered role: Customer, Catering Manager, Admin. | None. | `200` `data: { id, name, email, role, profileSummary }` | `401 UNAUTHORIZED`, `500 INTERNAL_ERROR` | Role is loaded from MongoDB, not from JWT claim alone. No privileged role mutation. | FR-AUTH-006/007/008, FR-PUB-008 |
| `POST /api/v1/manager-access-requests` | Customer submits a request for Catering Manager access. | Customer only. | Body may contain only fields approved after SRS 8.3; exact form fields are **PENDING**. Backend sets requester and requested role. | `201` `data: { requestId, status: "Pending", submittedAt }` | `401`, `403`, `422`, `500` | Submission does not grant Manager role. Rejected requests leave Customer unchanged. No self-assignment. | FR-CUS-011, BR-AUTH-004 |

## 5. Endpoint Catalog

Shared endpoints are counted once in the module where first defined:

- `GET /api/v1/bookings/{bookingId}` is defined in the Customer section but also available to owning Managers and Admins.
- `GET /api/v1/bookings/{bookingId}/payment-attempts` is defined in the Customer section but also available to owning Managers and Admins.
- `GET /api/v1/payment-attempts/{attemptId}` is defined in the Customer section but also available to owning Managers and Admins.

### 5.1 Public Endpoints

| Method & Route | Purpose | Auth & Role | Request | Success Response | Possible Errors | Ownership / Validation Rules | FR |
|---|---|---|---|---|---|---|---|
| `GET /api/v1/categories` | List catering categories for public display/filtering. | Public/Guest. | Optional `search`, `page`, `limit`. | `200` `data: [ { id, name, description, imageOrIcon } ]`, pagination `meta`. | `400`, `422`, `500` | No Admin-only fields exposed. Category CRUD is Admin-only elsewhere. | FR-PUB-002/004, FR-ADM-006 |
| `GET /api/v1/packages` | List/search/filter/sort packages from backend queries. | Public/Guest. | `search`, `categoryId`, `minPrice`, `maxPrice`, `sort=priceAsc\|priceDesc\|createdAtDesc`, `page`, `limit`. Exact sort allowlist is a technical detail. | `200` `data: [ { id, name, shortDescription, category, pricePerPerson, minimumGuestCount, image } ]`, `meta.pagination.total`. | `400`, `422`, `500` | Backend query only; no frontend-only filtering. Guest count/price filters validated. Visibility/availability rules are **PENDING (SRS 8.11)**. | FR-PUB-004/005, NFR-PERF-001 |
| `GET /api/v1/packages/featured` | List featured packages for the home page. | Public/Guest. | Optional `limit`. | `200` `data: [ packageCard ]`; empty list allowed. | `400`, `422`, `500` | Uses stored featured marker/equivalent. Authority/interaction with visibility is **PENDING**. | FR-PUB-003 |
| `GET /api/v1/packages/{packageId}` | Get complete package and embedded menu details. | Public/Guest. | `packageId` path parameter. | `200` `data: { id, name, description, images, category, pricePerPerson, minimumGuestCount, menuItems[], additionalInformation, managerBusinessInfo }` | `400`, `404`, `500` | Menu items remain embedded; no separate Menu endpoint. Detail visibility beyond valid reference is **PENDING (SRS 8.11)**. | FR-PUB-006 |

**Public testimonials:** The SRS allows testimonials only “if available,” and the approved database design has no confirmed testimonial collection. A `GET /api/v1/testimonials` endpoint is therefore **PENDING / not part of the MVP contract** until a data source and fields are approved.

### 5.2 Customer Endpoints

| Method & Route | Purpose | Auth & Role | Request | Success Response | Possible Errors | Ownership / Validation Rules | FR |
|---|---|---|---|---|---|---|---|
| `GET /api/v1/customers/me/dashboard` | Customer booking/payment summary. | Customer only. | None. | `200` `data: { totalBookings, pendingRequests, confirmedBookings, completedEvents, totalAmountPaid, recentBookings[] }` | `401`, `403`, `500` | Scoped by authenticated `customerId`. Paid totals use verified successful payments only. | FR-CUS-001, FR-ANL-001 |
| `GET /api/v1/customers/me/profile` | View own profile. | Customer only. | None. | `200` `data: { id, name, email, profile }` | `401`, `403`, `500` | Own profile only; no role field mutation. | FR-CUS-009 |
| `PATCH /api/v1/customers/me/profile` | Update allowed profile fields. | Customer only. | Body: permitted fields such as `name`, `contactNumber`, `address`, `imageUrl`, basic account info as permitted. Exact field list is an implementation detail. | `200` `data: { id, profile }` | `401`, `403`, `422`, `500` | Role, password, privileged flags, prices, and payment fields are not accepted. | FR-CUS-009, BR-AUTH-003 |
| `POST /api/v1/bookings` | Submit a fixed-price booking request. | Customer only. | Body: `{ "packageId": "...", "eventType": "<non-empty string>", "eventDate": "...", "eventLocation": "...", "guestCount": 10, "specialRequirements": "..." }`; `specialRequirements` is optional. Client price/total fields are ignored or rejected. | `201` `data: { bookingId, bookingReference, bookingStatus: "Pending", eventProgress: "Not Applicable", pricingSnapshot }` | `401`, `403`, `404` package, `422`, `500` | Backend loads package price; total = booking-time price × guest count; `eventType` must be a non-empty string with no enum or controlled value set enforced; guest count must meet package minimum; date validated. Availability beyond valid package reference is **PENDING**. | FR-CUS-002/003, FR-DATA-002/003, BR-BOOK-003/004/006/007 |
| `GET /api/v1/customers/me/bookings` | List own bookings. | Customer only. | Filters: `bookingStatus`, `eventProgress`, `paymentOutcome`, `eventDateFrom`, `eventDateTo`, `page`, `limit`. | `200` `data: [ bookingSummary ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Scoped by `customerId`. Shows status/progress/payment outcome separately. | FR-CUS-004/006 |
| `GET /api/v1/bookings/{bookingId}` | View role-scoped booking details. | Customer owner; Manager owner; Admin. | `bookingId`. | `200` `data: { bookingReference, bookingDate, customerInfo, managerInfo, packageInfo, embeddedMenuItems, eventDetails, guestCount, pricingSnapshot, totalAmount, bookingStatus, eventProgress, bookingPaymentOutcome, paymentAttempts[] }` | `401`, `403`, `404`, `500` | Customers only own bookings; Managers only bookings for own packages; Admins all. Booking details content/access are resolved by SRS 8.5; route strategy is PENDING and does not change this contract. | FR-CUS-004/006, FR-MGR-007, FR-ADM-007, SRS 8.5 |
| `POST /api/v1/bookings/{bookingId}/cancellation` | Cancel an eligible Pending booking. | Customer owner only. | `bookingId`; no body. | `200` `data: { bookingId, bookingStatus: "Cancelled", eventProgress: "Not Applicable" }` | `401`, `403`, `404`, `409`, `500` | Only own `Pending`. Confirmed bookings cannot be cancelled in MVP. No refund/penalty/rescheduling policy applied. | FR-CUS-005, BR-STAT-006/007/008 |
| `POST /api/v1/bookings/{bookingId}/payment-attempts` | Initiate full payment for an eligible completed booking. | Customer owner only. | `bookingId`; no client amount/status/paid field. Optional `Idempotency-Key` header is a technical recommendation. | `201` `data: { attemptId, internalTransactionId, amount, currency, provider: "Stripe", attemptStatus: "Pending", paymentFlowDescriptor }`. Exact descriptor shape is **PENDING**. | `401`, `403`, `404`, `409`, `422`, `429`, `502`, `500` | Requires `Confirmed` + `Completed` + no verified successful payment. Amount comes from immutable snapshot. Full payment only; no advance/partial payment. Internal ID is sent to Stripe; Stripe identifier stored separately when available. | FR-CUS-007, FR-PAY-001/002/003/004/005, BR-PAY-001/002/006 |
| `GET /api/v1/customers/me/payment-attempts` | Customer payment history. | Customer only. | Filters: `attemptStatus`, `bookingId`, `createdAtFrom`, `createdAtTo`, `page`, `limit`. | `200` `data: [ { attemptId, internalTransactionId, stripeIdentifier?, amount, attemptStatus, bookingContext, createdAt } ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Own attempts only. Failed attempts remain visible. Booking payment outcome is shown separately from attempt status. | FR-CUS-008, FR-PAY-009, FR-DATA-004 |
| `GET /api/v1/bookings/{bookingId}/payment-attempts` | Attempt history for one booking. | Customer owner; Manager owner; Admin. | `bookingId`; optional `attemptStatus`, `page`, `limit`. | `200` `data: [ paymentAttempt ]`, pagination `meta`. | `401`, `403`, `404`, `422`, `500` | Role-scoped access. Failed/retried attempts retained. | FR-CUS-004/008, FR-MGR-007 |
| `GET /api/v1/payment-attempts/{attemptId}` | View one payment attempt. | Customer owner; Manager owner; Admin. | `attemptId`. | `200` `data: { attemptId, internalTransactionId, stripeIdentifier?, amount, currency, provider, attemptStatus, verificationSummary, timestamps, bookingContext }` | `401`, `403`, `404`, `500` | No secrets or provider credentials. Attempt status distinct from booking outcome. | FR-CUS-008, FR-MGR-012, FR-ADM-008 |
| `POST /api/v1/payment-attempts/{attemptId}/verification` | Request backend verification/refresh for an attempt after Stripe flow. | Customer owner only for client-triggered verification. | `attemptId`; client must not send success/callback data as authority. Optional provider reference details are **PENDING**. | `200` `data: { attemptId, attemptStatus, bookingPaymentOutcome, verifiedAt? }` | `401`, `403`, `404`, `409`, `502`, `500` | Backend verifies with Stripe's supported server-side mechanism, correlates to internal ID/booking, and checks exact amount. Redirect/callback alone never sets `Paid`. | FR-PAY-006/007, BR-PAY-003/005 |
| `POST /api/v1/bookings/{bookingId}/reviews` | Submit one review for an eligible completed booking. | Customer owner only. | Body: `rating` integer 1–5, `text?` optional. | `201` `data: { reviewId, bookingId, rating, text?, createdAt }` | `401`, `403`, `404`, `409` duplicate/ineligible, `422`, `500` | Own booking with `eventProgress = Completed`. One review per booking. Payment is not required. Edit/delete/moderation/visibility rules are **PENDING (SRS 8.7)**. | FR-CUS-010, BR-REV-001..004 |
| `GET /api/v1/notifications` | Customer in-app notification history. | Customer only. | Filters: `readState=Unread\|Read`, `page`, `limit`. | `200` `data: [ { notificationId, eventType, message, readState, createdAt, readAt?, context } ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Own notifications only. Both Read and Unread are viewable. | FR-UX-005/007 |
| `PATCH /api/v1/notifications/{notificationId}` | Mark own notification as Read. | Customer owner only. | Body: `{ "readState": "Read" }`. | `200` `data: { notificationId, readState: "Read", readAt }` | `401`, `403`, `404`, `422`, `500` | Only `Read` transition is confirmed. Customer cannot modify others' notifications. New notifications start `Unread`. | FR-UX-006/007, BR-NOTIF-002/003/004 |

### 5.3 Manager Endpoints

| Method & Route | Purpose | Auth & Role | Request | Success Response | Possible Errors | Ownership / Validation Rules | FR |
|---|---|---|---|---|---|---|---|
| `GET /api/v1/managers/me/dashboard` | Manager operational/revenue summary. | Catering Manager only. | None. | `200` `data: { totalPackages, totalBookingRequests, confirmedBookings, completedEvents, revenueReceived, completedBookingsAwaitingPayment, paymentSummary }` | `401`, `403`, `500` | Scoped by `managerId`. Revenue uses verified successful payments only; failed attempts excluded. | FR-MGR-001, FR-ANL-001/002 |
| `GET /api/v1/managers/me/profile` | View manager personal/business profile. | Catering Manager only. | None. | `200` `data: { id, name, email, profile, businessProfile }` | `401`, `403`, `500` | Own profile only. | FR-MGR-013 |
| `PATCH /api/v1/managers/me/profile` | Update manager personal/business profile. | Catering Manager only. | Body: permitted personal fields plus `businessName`, `description`, `contactNumber`, `address`, `businessImage` equivalents. | `200` `data: { id, profile, businessProfile }` | `401`, `403`, `422`, `500` | No role/price/payment mutation. Business fields validated. | FR-MGR-013 |
| `GET /api/v1/managers/me/packages` | List own packages. | Catering Manager only. | Filters: `search`, `categoryId`, `minPrice`, `maxPrice`, `page`, `limit`. Visibility/availability filters are **PENDING**. | `200` `data: [ packageSummary ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Scoped by `managerId`. | FR-MGR-004 |
| `POST /api/v1/managers/me/packages` | Create package with embedded menu items. | Catering Manager only. | Body: `name`, `description`, `shortDescription`, `categoryId`, `image(s)`, `pricePerPerson`, `minimumGuestCount`, `menuItems[]`, `additionalInformation?`. | `201` `data: { packageId, ... }`, `Location` header. | `401`, `403`, `404` category, `422`, `500` | Stored under authenticated manager. Menu items embedded; no separate menu route. Fixed price per person. Visibility fields are **PENDING**. | FR-MGR-002/003 |
| `GET /api/v1/managers/me/packages/{packageId}` | View own package with full menu. | Catering Manager owner only. | `packageId`. | `200` `data: { packageId, name, pricePerPerson, minimumGuestCount, menuItems[], ... }` | `401`, `403`, `404`, `500` | Ownership enforced. | FR-MGR-004 |
| `PATCH /api/v1/managers/me/packages/{packageId}` | Update own package. | Catering Manager owner only. | Partial body of package fields including price/images/menu/descriptive fields. | `200` `data: { packageId, updatedFields }` | `401`, `403`, `404`, `422`, `500` | Price changes apply only to future bookings; existing booking snapshots/totals unchanged. No per-booking price override. Visibility fields are **PENDING**. | FR-MGR-005, BR-BOOK-005, FR-MGR-009 |
| `DELETE /api/v1/managers/me/packages/{packageId}` | Delete own package safely. | Catering Manager owner only. | `packageId`. | `204 No Content`. | `401`, `403`, `404`, `409` linked history, `500` | Historical booking integrity preserved. Hard delete blocked when bookings reference package under the recommended safeguard; alternate safe handling is PENDING. | FR-MGR-006, NFR-REL-002 |
| `GET /api/v1/managers/me/bookings` | List booking requests/confirmed events for own packages. | Catering Manager only. | Filters: `bookingStatus`, `eventProgress`, `paymentOutcome`, `eventDateFrom`, `eventDateTo`, `customerName`, `page`, `limit`. | `200` `data: [ bookingSummary ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Scoped by `managerId`. Prices/totals are read-only. | FR-MGR-007/010, FR-MGR-009 |
| `POST /api/v1/bookings/{bookingId}/decision` | Accept or reject a Pending booking. | Catering Manager owner only. | Body: `{ "decision": "Accept" \| "Reject" }`. | `200` `data: { bookingId, bookingStatus, eventProgress }` | `401`, `403`, `404`, `409` not Pending, `422`, `500` | Only own Pending booking. Accept => `Confirmed` + `Not Started`; Reject => `Rejected` + `Not Applicable`. No negotiation/price change. | FR-MGR-008/009, BR-STAT-004/005 |
| `PATCH /api/v1/bookings/{bookingId}/event-progress` | Update event progress for a Confirmed booking. | Catering Manager owner only. | Body: `{ "eventProgress": "Preparation" \| "In Progress" \| "Completed" }`. | `200` `data: { bookingId, eventProgress, updatedAt }` | `401`, `403`, `404`, `409` invalid transition, `422`, `500` | Only `Confirmed`; normal sequence `Not Started -> Preparation -> In Progress -> Completed`; completion only from `In Progress`; no skip/reverse/exception transitions. | FR-MGR-010/011, BR-STAT-009/010 |
| `GET /api/v1/managers/me/payment-attempts` | Payment/revenue records for manager's bookings. | Catering Manager only. | Filters: `attemptStatus`, `bookingId`, `customerId`, `createdAtFrom`, `createdAtTo`, `page`, `limit`. | `200` `data: [ paymentAttempt ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Scoped by `managerId`. Failed attempts shown separately; no manual paid endpoint exists. | FR-MGR-012/014 |

### 5.4 Admin Endpoints

| Method & Route | Purpose | Auth & Role | Request | Success Response | Possible Errors | Ownership / Validation Rules | FR |
|---|---|---|---|---|---|---|---|
| `GET /api/v1/admin/dashboard` | Platform-wide dashboard statistics. | Admin only. | None. | `200` `data: { totalCustomers, totalManagers, totalPackages, totalBookings, totalBookingsByManager: [ { managerId, totalBookings } ], totalCompletedEvents, revenueReceived, awaitingPaymentSummary, failedAttemptsSummary }` | `401`, `403`, `500` | Platform-wide scope. Backend computes total bookings for each Catering Manager by grouping booking records by `managerId`; the `managerId` filter on `GET /api/v1/admin/bookings` is not a substitute for this aggregation. Revenue uses verified successful payments only. | FR-ADM-001, FR-ANL-001/002 |
| `GET /api/v1/admin/customers` | Search/list customers. | Admin only. | `search` by name/email, `page`, `limit`. | `200` `data: [ customerSummary ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Admin-only. No password/auth secrets returned. | FR-ADM-003 |
| `GET /api/v1/admin/customers/{userId}` | View customer details and booking summary. | Admin only. | `userId`. | `200` `data: { id, name, email, profile, bookingSummary }` | `401`, `403`, `404`, `500` | Admin-only. | FR-ADM-003 |
| `GET /api/v1/admin/managers` | Search/list catering managers. | Admin only. | `search`, `managerActive?` exact field/semantics **PENDING**, `page`, `limit`. | `200` `data: [ managerSummary ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Admin-only. | FR-ADM-002 |
| `GET /api/v1/admin/managers/{userId}` | View manager details, packages, and bookings. | Admin only. | `userId`. | `200` `data: { id, profile, businessProfile, packages[], bookings[] }` | `401`, `403`, `404`, `500` | Admin-only. | FR-ADM-002 |
| `PATCH /api/v1/admin/managers/{userId}` | Activate/deactivate manager account. | Admin only. | Body field name/value semantics are **PENDING**; operation is confirmed by FR-ADM-002. | `200` `data: { userId, activationState }` where field naming is a logical placeholder. | `401`, `403`, `404`, `422`, `500` | Admin-only. Exact effect on sessions/JWT is implementation detail to verify. | FR-ADM-002 |
| `GET /api/v1/admin/manager-access-requests` | List Manager access requests. | Admin only. | Filters: `status=Pending\|Approved\|Rejected`, `submittedAtFrom`, `submittedAtTo`, `page`, `limit`. | `200` `data: [ requestSummary ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Admin-only. | FR-ADM-002 |
| `GET /api/v1/admin/manager-access-requests/{requestId}` | View request details. | Admin only. | `requestId`. | `200` `data: { requestId, user, status, submittedAt, review?, extraFields? }` | `401`, `403`, `404`, `500` | Extra form fields/documents/criteria are **PENDING (SRS 8.3)**. | FR-ADM-002 |
| `PATCH /api/v1/admin/manager-access-requests/{requestId}` | Approve or reject Manager access request. | Admin only. | Body: `{ "decision": "Approved" \| "Rejected" }`. | `200` `data: { requestId, status, userId, role }` | `401`, `403`, `404`, `409` already decided, `422`, `500` | Only Admin may decide. Approval invokes Admin-controlled role change; rejection leaves user as `Customer`. No self-approval. | FR-ADM-002/004, BR-AUTH-005 |
| `PATCH /api/v1/admin/users/{userId}/role` | Admin-controlled role change. | Admin only. | Body: `{ "role": "Customer" \| "Catering Manager" \| "Admin" }`. | `200` `data: { userId, role }` | `401`, `403`, `404`, `409`, `422`, `500` | Only authorized Admin operations. No user self-role change. Manager role should follow approved request workflow. Additional Admin-role assignment safeguards are **PENDING** beyond confirmed Admin-only restriction. | FR-ADM-004, FR-AUTH-004, BR-AUTH-003 |
| `GET /api/v1/admin/categories` | List categories for Admin management. | Admin only. | `search`, `page`, `limit`. | `200` `data: [ category ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Admin-only. | FR-ADM-006 |
| `POST /api/v1/admin/categories` | Create category. | Admin only. | Body: `name`, `description?`, `imageOrIcon?`. | `201` `data: { categoryId, name }`, `Location` header. | `401`, `403`, `422`, `500` | Name uniqueness is not confirmed; no unique-name policy assumed. | FR-ADM-006 |
| `PATCH /api/v1/admin/categories/{categoryId}` | Update category. | Admin only. | Partial category body. | `200` `data: { categoryId, updatedFields }` | `401`, `403`, `404`, `422`, `500` | Admin-only; validate referenced category use. | FR-ADM-006 |
| `DELETE /api/v1/admin/categories/{categoryId}` | Delete category safely. | Admin only. | `categoryId`. | `204 No Content`. | `401`, `403`, `404`, `409` referenced by packages, `500` | Historical package/booking snapshots preserved; no cascade delete assumed. | FR-ADM-006, NFR-REL-002 |
| `GET /api/v1/admin/packages` | Platform-wide package search/filter. | Admin only. | `search`, `categoryId`, `managerId`, `minPrice`, `maxPrice`, `page`, `limit`. Visibility filters are **PENDING**. | `200` `data: [ packageSummary ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Admin-only. | FR-ADM-005 |
| `GET /api/v1/admin/packages/{packageId}` | View platform package details incl. menu. | Admin only. | `packageId`. | `200` `data: { packageId, manager, category, pricePerPerson, minimumGuestCount, menuItems[], ... }` | `401`, `403`, `404`, `500` | Admin-only. | FR-ADM-005 |
| `PATCH /api/v1/admin/packages/{packageId}` | Admin update/moderation of package information. | Admin only. | Partial package body; exact moderation fields are **PENDING** where visibility is involved. | `200` `data: { packageId, updatedFields }` | `401`, `403`, `404`, `422`, `500` | Historical booking snapshots remain unchanged. Do not apply unconfirmed visibility policy. | FR-ADM-005 |
| `DELETE /api/v1/admin/packages/{packageId}` | Remove inappropriate/misleading package safely. | Admin only. | `packageId`. | `204 No Content`. | `401`, `403`, `404`, `409` linked bookings, `500` | Preserve historical booking records; no cascade delete. | FR-ADM-005, NFR-REL-002 |
| `GET /api/v1/admin/bookings` | Platform-wide booking search/filter. | Admin only. | Filters: `customerName`, `managerId`, `eventDateFrom`, `eventDateTo`, `bookingStatus`, `eventProgress`, `attemptStatus`, `paymentOutcome`, `page`, `limit`. | `200` `data: [ bookingSummary ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Admin-only. Status/payment filters separate. Exceptional status-change endpoints are **PENDING (SRS 8.2)** and are not defined. | FR-ADM-007/009 |
| `GET /api/v1/admin/payment-attempts` | Monitor all payment attempts/transactions. | Admin only. | Filters: `attemptStatus=Pending\|Paid\|Failed\|Refunded`, `bookingId`, `customerId`, `managerId`, `createdAtFrom`, `createdAtTo`, `page`, `limit`. | `200` `data: [ paymentAttempt ]`, pagination `meta`. | `401`, `403`, `422`, `500` | Failed attempts excluded from revenue. `Refunded` view is monitoring/display only; refund workflow is **PENDING (SRS 8.6)**. | FR-ADM-008/009 |

### 5.5 Payment Provider Webhook

| Method & Route | Purpose | Auth & Role | Request | Success Response | Possible Errors | Ownership / Validation Rules | FR |
|---|---|---|---|---|---|---|---|
| `POST /api/v1/webhooks/stripe` | Receive Stripe event notifications as verification input. | Provider-authenticated via Stripe signature verification; no user JWT. | Stripe event payload and signature headers. Exact event types/payload shape are **PENDING**. | `200` `{ "received": true }` | `400` invalid signature/payload, `429`, `500` | Treated as input to the same verification/idempotency service; never a separate “mark paid” path. Backend correlates to internal transaction ID and checks amount/booking. Duplicate events are idempotent. Provider secrets stay server-side. | FR-PAY-006/008, NFR-REL-001, NFR-SEC-003 |

### 5.6 AI Chatbot Endpoint

| Method & Route | Purpose | Auth & Role | Request | Success Response | Possible Errors | Ownership / Validation Rules | FR |
|---|---|---|---|---|---|---|---|
| `POST /api/v1/ai/chat` | CaterPro Assistant package guidance and platform FAQ using backend data. | Access scope is **PENDING**: customer-only or public Guest access must be confirmed. In all cases, provider keys remain server-side. | Body: `messages[]` for current session context; optional structured `guestCount`, `budget`, `eventType`, `preferences`. Exact message schema is **PENDING**. | `200` `data: { reply, groundedPackageReferences[] }` with package names/IDs/prices sourced from MongoDB only. | `400`, `422`, `429`, `502`, `503`, `500` | Backend retrieves actual platform data; assistant must not invent prices or availability. No Gemini key or prompt-secret exposure. Message history persistence is not defined in the database design. | FR-AI-001..004, NFR-SEC-002 |

## 6. Payment Security Contract

### 6.1 Confirmed Rules

- Full payment only; no advance/down payment or partial payment.
- Payment allowed only for the customer's own booking with `bookingStatus = Confirmed`, `eventProgress = Completed`, and no verified successful payment.
- Every initiation creates a separate attempt record with a backend-generated unique internal transaction ID.
- The internal transaction ID is sent to Stripe during initiation and is the source-of-truth correlation identifier.
- Stripe-provided identifiers are stored in a separate field when available; exact naming/format is **PENDING (SRS 8.10)**.
- Client-supplied amount, price, status, or `paid` flag is never trusted.
- `Paid` is recorded only after backend verification through Stripe's supported server-side mechanism.
- Redirects, callbacks, and untrusted client responses MUST NOT mark an attempt or booking as `Paid`.
- Failed attempts remain in history; retry creates a new attempt only while no verified success exists.
- After any verified success, further attempts are rejected.
- Duplicate redirects/webhooks/verification responses are idempotent.
- Managers have no endpoint to manually mark a booking paid.

### 6.2 Payment Flow Contract

1. Customer calls `POST /api/v1/bookings/{bookingId}/payment-attempts`.
2. Express validates ownership and eligibility, derives the amount from `booking.pricingSnapshot.totalAmount`, creates a `Pending` attempt, and generates the internal transaction ID.
3. Express initiates the Stripe flow with the internal transaction ID. The exact returned descriptor (checkout URL, client secret, or equivalent) is **PENDING** because the selected Stripe integration approach is not fully specified.
4. Stripe returns the customer to the client and/or sends webhook events.
5. Client calls `POST /api/v1/payment-attempts/{attemptId}/verification` to request backend verification/refresh; webhook events enter `POST /api/v1/webhooks/stripe`.
6. Backend verifies with Stripe, correlates to the correct internal attempt, checks booking reference and exact amount, and updates attempt/booking state.
7. Verified success sets attempt `Paid`, booking payment outcome `Paid`, creates the `Payment Successful` notification, and prevents further attempts.

### 6.3 Idempotency and Retry Rules

- The backend-generated internal transaction ID (shown as `internalTransactionId` here) must be globally unique; exact wire field naming is **PENDING (SRS 8.10)**.
- A client `Idempotency-Key` header is a **technical recommendation** for initiation retries; it does not replace the internal ID.
- `stripeIdentifier`, once field naming is resolved, should be uniquely/sparsely enforced where provider guarantees make that safe; exact behavior is **PENDING**.
- At most one verified `Paid` attempt per booking is enforced by backend conditional updates and the database partial unique index.
- Duplicate webhook/verification inputs must return a safe success/no-op response without creating additional payments.
- `Refunded` is an attempt status for display/tracking only; no refund initiation endpoint is defined.

## 7. Backend Query and Aggregation Requirements

### 7.1 Query-Backed Endpoints

Backend query behavior is required for:

- `GET /api/v1/packages` - search, category/price filters, sort, pagination.
- `GET /api/v1/packages/featured` - stored featured marker.
- `GET /api/v1/managers/me/packages` and `GET /api/v1/admin/packages` - ownership/platform filters.
- `GET /api/v1/customers/me/bookings`, `GET /api/v1/managers/me/bookings`, `GET /api/v1/admin/bookings` - status/progress/payment/date/customer/manager filters.
- Payment attempt lists for customer, manager, and admin.
- Notification history filtering by read state.

### 7.2 Aggregation-Backed Dashboard Endpoints

| Endpoint | Aggregation Purpose | Required Definition |
|---|---|---|
| `GET /api/v1/customers/me/dashboard` | Counts and recent summaries scoped to `customerId`; paid total from verified attempts. | Verified successful payments only. |
| `GET /api/v1/managers/me/dashboard` | Package/booking/event counts, Revenue Received, awaiting payment, failed attempts separately. | Scoped to `managerId`; failed attempts excluded from revenue. |
| `GET /api/v1/admin/dashboard` | Platform counts, total bookings for each Catering Manager grouped by `managerId`, status distribution support, Revenue Received, monthly revenue support, popular packages support. | Verified successful payments only; failed attempts excluded. The `managerId` filter on `GET /api/v1/admin/bookings` is not a substitute for the grouped per-manager booking total. |
| `GET /api/v1/admin/payment-attempts` | Transaction monitoring and refunded-status display. | `Refunded` does not imply an approved refund workflow. |

## 8. Security, Validation, and Rate Limiting

### 8.1 Authentication and Authorization

- Protected endpoints require `Authorization: Bearer <JWT>`.
- Express verifies JWT signature via Better Auth JWKS, issuer, audience, and expiration before trusting identity context.
- Current role is loaded from MongoDB for every protected request; stale JWT role claims are not authoritative for RBAC.
- Ownership is enforced server-side for bookings, packages, profiles, payment attempts, reviews, and notifications.
- Frontend route guards are UX only; backend rules are authoritative.

### 8.2 Input Validation

- Backend validates all request bodies, query parameters, and path parameters.
- Required fields, guest count, event date, package reference, ratings, enums, and pagination values are validated.
- Privileged fields (`role`, price, total, attempt status, booking status, event progress, booking payment outcome, `paid`) are rejected or ignored in endpoints where clients must not supply them.
- User-displayed text is sanitized/encoded as appropriate.
- Validation errors return all known field issues in `error.details`.

### 8.3 Rate Limiting

- **Technical Recommendation:** Apply rate limiting to Better Auth auth flows as configured, `POST /api/v1/ai/chat`, and payment initiation.
- Exact limits and windows are **PENDING**; implementation should communicate limits via standard response headers such as `RateLimit-Limit`, `RateLimit-Remaining`, and `RateLimit-Reset`.
- Exceeded limits return `429 RATE_LIMITED`.

### 8.4 Secrets and External Providers

- Stripe secret keys, Stripe webhook secrets, Gemini API keys, Better Auth secrets, MongoDB credentials, and JWT signing/config secrets are never returned by any endpoint.
- Stripe verification and Gemini calls occur only server-side.
- Webhook signature verification is mandatory before processing Stripe events.
- Upstream failures return safe messages and `UPSTREAM_ERROR` without exposing provider details.

## 9. Endpoints Not Defined in MVP

The following are intentionally absent:

- Quotation negotiation or per-booking price change endpoints.
- Advance/down-payment or partial-payment endpoints.
- Manual “mark paid” endpoints for Customers, Managers, or Admins.
- Refund initiation/approval/processing endpoints; only `Refunded` status monitoring is represented.
- Confirmed-booking cancellation endpoints.
- Exceptional booking status transition endpoints beyond confirmed MVP rules.
- Separate menu CRUD endpoints; menu items are embedded in package endpoints.
- Email/SMS notification endpoints.
- Wishlist, event calendar, or PDF quotation endpoints.
- Testimonial endpoint until a data source is approved.

## 10. Pending Decisions and Unresolved Details

| Item | Status | API Impact |
|---|---|---|
| SRS 8.1 quotation terminology/artifact | PENDING | No quotation endpoint or negotiation fields. |
| SRS 8.2 detailed transition matrix/exception handling | PENDING | Only confirmed decision, cancellation, and progress endpoints are defined. |
| SRS 8.3 Manager-request form fields/documents/criteria | PENDING | Request body beyond baseline request metadata is not defined. |
| SRS 8.5 booking-details route/presentation | PENDING implementation decision | Required details/access are defined; route strategy may differ in UI. |
| SRS 8.6 refund workflow/authority | PENDING | Status monitoring only; no refund action endpoint. |
| SRS 8.7 review edit/delete/moderation/visibility | PENDING | Only review creation is defined. |
| SRS 8.9 currency formatting/localization/Stripe support | PENDING | BDT is display currency; JSON money formatting/settlement assumptions are unresolved. |
| SRS 8.10 identifier names and Stripe response shape | PENDING | Internal transaction ID concept confirmed; logical API names used here are placeholders. Exact internal/Stripe wire field names, Stripe identifier format, and verification payload details unresolved. |
| SRS 8.11 package visibility/activation/availability | PENDING | No visibility-state values or policy filters are implemented. |
| Better Auth exact route names/token mechanism/JWKS config | PENDING version-dependent | Express boundary is defined; exact Better Auth paths/config must be verified. |
| Stripe integration flow and initiation response | PENDING | Exact checkout/session descriptor is unresolved. |
| Pagination defaults/maxima and rate-limit values | PENDING | Conventions are defined; numeric policy is unresolved. |
| AI chat access scope and exact message schema | PENDING | Endpoint exists; guest access and detailed schema require confirmation. |
| Testimonials data source | PENDING | No MVP endpoint defined. |

## 11. SRS Traceability Summary

| SRS Requirement Area | Endpoints / Contract Sections |
|---|---|
| FR-PUB-002/003/004/005/006 | Public categories and package endpoints. |
| FR-AUTH-001/002/003/005 | Better Auth-managed boundary; `GET /api/v1/me`. |
| FR-AUTH-004/007/008/009, NFR-SEC-001/003/004/005/006 | Auth conventions, RBAC/ownership rules, JWKS verification, and input sanitization boundaries. |
| FR-CUS-001..011 | Customer dashboard, profile, booking, cancellation, payment, review, notification, and manager-access-request endpoints. |
| FR-MGR-001..014 | Manager dashboard, profile, package CRUD, booking decisions, progress updates, payment visibility, and no-manual-paid rule. |
| FR-ADM-001..009 | Admin dashboard, user/manager/category/package/booking/transaction endpoints. |
| FR-PAY-001..010 | Payment initiation, verification, webhook, idempotency, retry, and security contract. |
| FR-AI-001..004 | `POST /api/v1/ai/chat` and AI security rules. |
| FR-UX-005/006/007 | Customer notification list and mark-read endpoint. |
| FR-ANL-001/002 | Dashboard aggregation endpoints and query/aggregation section. |
| FR-DATA-001..004 | Validation conventions, backend-calculated amounts, and transaction auditability. |
| NFR-PERF-001/002 | Backend query and aggregation requirements. |
| NFR-REL-001/002 | Payment idempotency and deletion/history safeguards. |
| NFR-MAI-001/002 | Consistent contract, error structure, request IDs, and audit-oriented fields. |

## 12. Endpoint Count Summary

| Module | Unique Express Endpoint Count |
|---|---:|
| Authentication/identity context and manager-access submission | 2 |
| Public | 4 |
| Customer | 15 |
| Manager | 12 |
| Admin | 20 |
| Payment webhook | 1 |
| AI chatbot | 1 |
| **Total** | **55** |

Better Auth-managed route families are not counted as Express-owned endpoints because their exact paths/methods are version-dependent.

## 13. Contract Validation Checklist

- [x] Base path, JSON, naming, pagination, filtering, sorting, success, and error conventions defined.
- [x] Better Auth primary session/JWT boundary kept separate from Express verification.
- [x] Public package/category endpoints defined; testimonials marked PENDING.
- [x] Customer, Manager, Admin, payment webhook, and AI endpoints defined.
- [x] Ownership and role rules included for every protected endpoint.
- [x] Payment security, idempotency, retries, and no client-controlled success documented.
- [x] Backend query and aggregation requirements documented.
- [x] Rate limiting, validation, and security considerations documented.
- [x] SRS FR traceability mapped.
- [x] Unresolved decisions preserved as PENDING.
