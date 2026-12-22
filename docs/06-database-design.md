# 06 - Database Design

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro - Catering Service Management Platform |
| Document Title | Database Design |
| Version | 0.1 (Draft) |
| Status | Draft - implementation-ready MVP MongoDB data model |
| Source Basis | `docs/01-project-overview.md`, `docs/02-srs.md`, `docs/03-user-stories.md`, `docs/04-business-rules.md`, `docs/05-system-architecture.md` |
| Scope | MongoDB collections, document structures, relationships, validation constraints, indexes, query/aggregation considerations, historical integrity, and data security for the CaterPro MVP. |

## 2. Purpose and Scope

This document defines the MongoDB data model for the CaterPro MVP. It translates confirmed SRS requirements, business rules, and architecture decisions into logical collections and document structures.

This document does **not** define application code, API routes, new business policies, or features outside the approved MVP. It also does not redefine Better Auth internal schemas or JWT/JWKS configuration details that are version-dependent.

### 2.1 Design Labels

- **Confirmed:** Required by the SRS, business rules, or approved architecture.
- **Technical Recommendation:** Implementation-oriented design choice that supports confirmed requirements without changing business policy.
- **Assumption:** A working design assumption that should be validated during implementation.
- **PENDING:** Requires business or technical confirmation and must not be treated as confirmed behavior.

## 3. Data Model Scope and Boundaries

### 3.1 Collections Designed

The MVP data model is organized around these logical collections:

1. `users` - application user profile/role data integrated with Better Auth identity.
2. `managerAccessRequests` - Customer requests for Catering Manager access.
3. `categories` - catering categories managed by Admin.
4. `packages` - catering packages with **embedded menu items**.
5. `bookings` - customer booking requests with immutable pricing/package snapshots.
6. `paymentAttempts` - payment attempt/transaction records with internal and Stripe identifiers kept separate.
7. `reviews` - one review per eligible completed booking.
8. `notifications` - stored in-app notifications for confirmed customers.

Better Auth adapter/plugin collections such as identity, session, account, verification, and JWT/JWKS-related records are treated as **Better Auth-managed** collections. Their exact names and fields are version-dependent and must be verified against the selected Better Auth configuration.

### 3.2 Explicit Boundaries

- **Confirmed:** Menu items are embedded inside `packages`; no separate `menuItems` collection is defined.
- **Technical Recommendation:** Payment attempts are the transaction records for MVP; no separate generic `payments` or `transactions` collection is introduced.
- **Confirmed/PENDING:** `Refunded` is a supported payment-attempt status for tracking/display where applicable, but no refund workflow is confirmed.
- **Confirmed/PENDING:** Package state is split into Catering Manager-controlled `availabilityStatus` and Admin-controlled `visibility`; allowed values, transitions, and exact listing/detail/booking effects remain PENDING under SRS 8.11.
- **Confirmed/PENDING:** Admin issue/fraud handling is a required responsibility, but no report collection, status model, workflow, or resolution rule is defined.
- **Conditional/PENDING:** Testimonials are conditional ("if available"). A `reviews` document is customer feedback and MUST NOT automatically become a public testimonial; no testimonial collection or publication flag is added.
- **Source-optional / excluded from MVP unless separately approved:** PDF quotation generation (A L601), email notifications (A L602), wishlist (A L603), and event calendar (A L604). No collections or fields are added for these features.
- **Out of MVP scope (confirmed):** SMS notifications, negotiation, partial payment, advance/down-payment, and any quotation workflow or artifact beyond the unresolved terminology note in Section 13.

## 4. Relationship Overview

| Relationship | Cardinality | Reference / Mechanism | Notes |
|---|---:|---|---|
| Better Auth identity ↔ application user | 1:1 (recommended) | Shared adapter-aligned user document or stable user reference | Exact Better Auth collection/field names are version-dependent. Express must load the current application role from MongoDB. |
| `users` (Customer) → `bookings` | 1:N | `bookings.customerId` | Customer can access only own bookings. |
| `users` (Manager) → `packages` | 1:N | `packages.managerId` | Manager can manage only own packages. |
| `categories` → `packages` | 1:N | `packages.categoryId` | Category is used for package classification and discovery filters. |
| `packages` → embedded menu items | 1:N embedded | `packages.menuItems[]` | No separate Menu collection. |
| `users` (Customer) → `managerAccessRequests` | 1:N | `managerAccessRequests.userId` | Admin approval changes role only through authorized action. |
| `packages` → `bookings` | 1:N | `bookings.packageId` plus immutable snapshot | Bookings retain historical package/menu/price data even if packages change or are removed. |
| `users` (Manager) → `bookings` | 1:N | `bookings.managerId` | Manager access is limited to bookings for own packages. |
| `bookings` → `paymentAttempts` | 1:N | `paymentAttempts.bookingId` | Every initiation creates a separate attempt; failed attempts remain. |
| `bookings` → `reviews` | 1:0..1 | `reviews.bookingId` unique | One review per booking; only own completed bookings are eligible. |
| `users` (Customer) → `notifications` | 1:N | `notifications.customerId` | Customer can read/mark only own notifications. |
| `notifications` → `bookings` / `paymentAttempts` | Optional reference | `notifications.context.*` | Used where a notification relates to a booking or successful payment. |

## Entity Relationship Diagram (ERD)

The following conceptual ERD shows only the eight CaterPro application collections defined in this document. It uses MongoDB reference fields and embedded documents rather than SQL-style physical tables. Better Auth-managed identity, session, verification, account, and JWT/JWKS collections are intentionally not shown as manually designed CaterPro collections because their names and fields are version-dependent.

```mermaid
erDiagram
    users {
        ObjectId _id PK
        String email UK "Unique normalized email"
        String name
        String role "Customer, Catering Manager, or Admin"
        Boolean managerActive "Optional / reserved; PENDING storage, session, authorization, and deactivation semantics"
        Embedded profile
        Embedded businessProfile
        Embedded roleAudit
    }

    managerAccessRequests {
        ObjectId _id PK
        ObjectId userId FK
        String requestedRole
        String status
        Embedded review "Contains optional Admin decidedBy reference"
        Embedded extraFields "PENDING; no approved fields are defined"
    }

    categories {
        ObjectId _id PK
        String name
        String description
        String imageOrIcon
    }

    packages {
        ObjectId _id PK
        ObjectId managerId FK
        ObjectId categoryId FK
        String name
        Decimal128 pricePerPerson "Fixed price per person"
        Int32 minimumGuestCount
        Embedded menuItems "Embedded menu item documents; not a collection"
        Boolean isFeatured
        String availabilityStatus "PENDING values; Catering Manager-controlled"
        String visibility "PENDING values; Admin-controlled"
    }

    bookings {
        ObjectId _id PK
        String bookingReference UK
        ObjectId customerId FK
        ObjectId managerId FK
        ObjectId packageId FK
        Embedded pricingSnapshot "Immutable price, guest count, total, currency, calculatedAt"
        Embedded event "Includes required non-empty event.eventType; no enum defined"
        String bookingStatus
        String eventProgress
        String bookingPaymentOutcome
        Embedded verifiedPayment "Contains successful paymentAttemptId when present"
        Embedded packageSnapshot "Immutable package, menu, and manager business display data"
        Embedded customerSnapshot
        Embedded bookingStatusHistory
        Embedded eventProgressHistory
    }

    paymentAttempts {
        ObjectId _id PK
        String internalTransactionId UK "Backend-generated source-of-truth ID"
        ObjectId bookingId FK
        ObjectId customerId FK
        ObjectId managerId FK
        Decimal128 amount
        String currency
        String provider "Stripe for MVP"
        String paymentMethod
        String attemptStatus
        String stripeIdentifier "Exact field name and format remain PENDING"
        Embedded verification
        Embedded verificationEvents
    }

    reviews {
        ObjectId _id PK
        ObjectId bookingId FK, UK "One review per booking"
        ObjectId customerId FK
        ObjectId packageId FK "Optional reporting/display reference"
        ObjectId managerId FK "Optional reporting/display reference"
        Int32 rating
        String text
    }

    notifications {
        ObjectId _id PK
        ObjectId customerId FK
        String eventType
        String message
        String readState
        Date readAt
        Embedded context "May contain bookingId and paymentAttemptId references"
    }

    users ||--o{ managerAccessRequests : userId
    users |o--o{ managerAccessRequests : decidedBy
    users ||--o{ packages : managerId
    categories ||--o{ packages : categoryId

    users ||--o{ bookings : customerId
    users ||--o{ bookings : managerId
    packages ||--o{ bookings : packageId

    bookings ||--o{ paymentAttempts : bookingId
    users ||--o{ paymentAttempts : customerId
    users ||--o{ paymentAttempts : managerId
    paymentAttempts |o--o| bookings : paymentAttemptId

    bookings ||--o| reviews : bookingId
    users ||--o{ reviews : customerId
    packages |o--o{ reviews : packageId
    users |o--o{ reviews : managerId

    users ||--o{ notifications : customerId
    bookings |o--o{ notifications : bookingId
    paymentAttempts |o--o{ notifications : paymentAttemptId
```

### ERD Explanation

- **Collection meanings:** `users` stores application profile and current role data aligned with Better Auth identity. `managerAccessRequests` records Customer requests for Manager access. `categories` holds Admin-managed package taxonomy. `packages` holds manager-owned fixed-price packages and embedded menus. `bookings` stores booking requests, status/progress, and immutable historical snapshots. `paymentAttempts` stores one record per payment initiation. `reviews` stores one review per eligible completed booking. `notifications` stores customer in-app notification history.
- **Referenced relationships:** MongoDB `ObjectId` references are represented by `users.userId` relationships through `managerAccessRequests.userId` and optional `review.decidedBy`; `packages.managerId` and `packages.categoryId`; `bookings.customerId`, `bookings.managerId`, and `bookings.packageId`; `paymentAttempts.bookingId`, `paymentAttempts.customerId`, and `paymentAttempts.managerId`; `bookings.verifiedPayment.paymentAttemptId`; `reviews.bookingId`, `reviews.customerId`, and optional `reviews.packageId`/`reviews.managerId`; and `notifications.customerId` with optional `notifications.context.bookingId`/`notifications.context.paymentAttemptId`. These are application references supported by documented indexes; they are not presented as SQL foreign keys.
- **Embedded data:** `packages.menuItems[]` is embedded and is not a separate entity. Other embedded structures shown are `users.profile`, `users.businessProfile`, `users.roleAudit`, `managerAccessRequests.review`, `managerAccessRequests.extraFields`, the `bookings` snapshots and histories, `paymentAttempts.verification`/`verificationEvents`, and `notifications.context`. Booking pricing, package/menu/business, customer, and event data (including required `event.eventType`) embedded on a booking are not separate collections.
- **Booking snapshots:** Package prices, menus, and business details can change after a booking is created. The immutable `pricingSnapshot` and `packageSnapshot` preserve the booking-time price, guest count, backend-calculated total, and display details so later package changes or deletion safeguards cannot alter the payable amount or historical booking evidence.
- **Separate payment attempts:** Each initiation creates a distinct `paymentAttempts` record with a unique backend internal transaction ID. Attempt statuses, failures, retries, and idempotency records remain separate from the booking's overall `bookingPaymentOutcome`, which changes to `Paid` only after backend verification.
- **PENDING items:** The Better Auth identity-to-application-user `1:1` relationship is a recommended integration boundary only; exact internal collection and field names are PENDING and are not modeled here. `managerAccessRequests.extraFields` and `review.note` criteria remain PENDING. No package `availabilityStatus`/`visibility` values, issue/fraud report relationship, refund workflow, public testimonial relationship, review moderation/visibility, or confirmed-booking exception relationship is added. Exact Stripe identifier naming and webhook response shape remain PENDING. The optional review and notification context references shown above are documented optional references, not new business rules.

## 5. Common Conventions

### 5.1 BSON Type Conventions

| Concept | BSON Type | Label | Notes |
|---|---|---|---|
| Primary keys | `ObjectId` | Technical Recommendation | Logical documents use `_id`. Exact Better Auth identifier types must be verified. |
| References | `ObjectId` | Technical Recommendation | Store references by `_id`; denormalized snapshots preserve history. |
| Money | `Decimal128` | Technical Recommendation | Avoid floating-point money errors. BDT is the confirmed business display currency; exact formatting/localization is PENDING. |
| Counts / ratings | `Int32` | Technical Recommendation | Guest counts and ratings are whole numbers. |
| Dates/times | `Date` | Technical Recommendation | Use UTC instants stored as BSON dates. |
| Text | `String` | Confirmed/Technical Recommendation | Required text must be validated by the backend before storage. |
| Flags | `Boolean` | Technical Recommendation | Used only where a confirmed feature requires a flag, e.g., featured packages. |

### 5.2 Canonical Status Values

| Field | Confirmed Values | Notes |
|---|---|---|
| `users.role` | `Customer`, `Catering Manager`, `Admin` | Guest is unauthenticated and is not a stored registered role. Exact internal role constants are implementation details. Role changes are Admin-only; exact promotion and audit details are PENDING. |
| `packages.availabilityStatus` | PENDING | Catering Manager-controlled package state for that Manager's own packages. No values or transitions are confirmed. |
| `packages.visibility` | PENDING | Admin-controlled package state across the platform. No values or transitions are confirmed. |
| `bookings.bookingStatus` | `Pending`, `Confirmed`, `Rejected`, `Cancelled` | Separate from event progress and payment outcome. Completion is recorded in `eventProgress`; `bookingStatus` remains `Confirmed` after service completion. |
| `bookings.eventProgress` | `Not Applicable`, `Not Started`, `Preparation`, `In Progress`, `Completed` | Normal MVP progression: `Not Started -> Preparation -> In Progress -> Completed`. No skip/reverse/exception transitions are confirmed. |
| `paymentAttempts.attemptStatus` | `Pending`, `Paid`, `Failed`, `Refunded` | `Paid` only after backend verification. `Refunded` is tracking/display only until workflow is confirmed; refunded views are required where applicable. |
| `bookings.bookingPaymentOutcome` | `Awaiting Payment`, `Paid` | Derived from verified successful payment attempts. `Failed` is attempt-level only and is not a terminal booking outcome. |
| `notifications.readState` | `Unread`, `Read` | New notifications start `Unread`. |
| `managerAccessRequests.status` | `Pending`, `Approved`, `Rejected` | Approval must be an Admin-controlled action. |

**Canonical terminology note:** Source requirement wording that describes a booking as being marked `Completed` is represented in this design by `eventProgress = Completed`; `bookingStatus` remains `Confirmed`. No literal `Completed` `bookingStatus` value is added.

## 6. Detailed Collection Designs

### 6.1 `users`

**Purpose:** Store application-level profile, role, and business-profile data aligned with the Better Auth identity.

**Classification:** Confirmed need; exact field mapping to Better Auth adapter collections is version-dependent.

| Field | BSON Type | Required / Optional | Constraints, References, and Notes | Basis |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Canonical application user identifier; should align with the Better Auth user identity where supported. | Technical Recommendation |
| `email` | `String` | Required | Unique, normalized lowercase address. Uniqueness is confirmed. Better Auth may also enforce this. | FR-AUTH-001; Confirmed |
| `name` | `String` | Required | Non-empty display/user name. | FR-AUTH-001; Confirmed |
| `role` | `String` enum | Required | One of `Customer`, `Catering Manager`, `Admin`. Default for every new account is `Customer`, including Google sign-up. Role changes are Admin-only; exact promotion rules and audit details are PENDING. | BR-AUTH-001/002; A L375; Confirmed / PENDING details |
| `profile` | Embedded document | Optional | Application profile fields such as contact information and profile image URL; exact field set is an implementation mapping of confirmed profile requirements. | FR-CUS-009, FR-MGR-013; Technical Recommendation |
| `profile.contactNumber` | `String` | Optional | Validated before storage when supplied. | Technical Recommendation |
| `profile.address` | `String` | Optional | User/profile address where supplied. | Technical Recommendation |
| `profile.imageUrl` | `String` | Optional | Profile image URL/reference. | FR-CUS-009; Confirmed need / implementation detail |
| `businessProfile` | Embedded document | Conditional | Manager business information used in package details and manager profile views. Exact completeness rules are not fully specified. | FR-MGR-013, FR-PUB-006; Confirmed need |
| `businessProfile.businessName` | `String` | Conditional | Required for manager-facing business display where the business profile is used. | FR-MGR-013; Confirmed need |
| `businessProfile.description` | `String` | Conditional | Manager business description. | FR-MGR-013; Confirmed need |
| `businessProfile.contactNumber` | `String` | Conditional | Manager business contact number. | FR-MGR-013; Confirmed need |
| `businessProfile.address` | `String` | Conditional | Manager business address. | FR-MGR-013; Confirmed need |
| `businessProfile.imageUrl` | `String` | Conditional | Business image URL/reference. | FR-MGR-013; Confirmed need |
| `managerActive` | `Boolean` | Optional / reserved | Reserved for Admin activation/deactivation of `Catering Manager` accounts; Admin activation/deactivation is a confirmed responsibility and remains Admin-only. Exact storage semantics, session effects, authorization effects, and deactivation behavior (including dashboard/package/booking/display effects) remain PENDING. | FR-ADM-002; A L369; Confirmed responsibility / PENDING details |
| `roleAudit` | Embedded document | Optional | Reserved for Admin role-change audit metadata; supports NFR auditability. Exact fields and retention are PENDING. | NFR auditability; Technical Recommendation / PENDING details |
| `createdAt` / `updatedAt` | `Date` | Required | Creation/update timestamps. | Technical Recommendation |

**Validation and integrity notes**

- **Confirmed:** Only three registered roles exist; Guest is not a stored role.
- **Confirmed:** New accounts default to `Customer`; no self-service assignment of `Catering Manager` or `Admin`.
- **Confirmed:** Express loads the current role from MongoDB; JWT role claims must not be the sole authorization source.
- **Confirmed/PENDING:** Only an Admin may change roles or activate/deactivate manager accounts. Admin activation/deactivation is a confirmed responsibility, but exact storage semantics, session effects, authorization effects, and deactivation behavior remain PENDING.
- **Technical Recommendation:** Do not store password hashes, OAuth tokens, or session tokens in this application document; leave them to Better Auth-managed collections.
- **PENDING:** Exact Better Auth adapter field names, user collection naming, social-account linking shape, and `managerActive` storage semantics and behavior must be verified/approved.

---

### 6.2 `managerAccessRequests`

**Purpose:** Record Customer requests for Catering Manager access for Admin review.

**Classification:** Confirmed need; detailed request fields/criteria remain PENDING.

| Field | BSON Type | Required / Optional | Constraints, References, and Notes | Basis |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Primary key. | Technical Recommendation |
| `userId` | `ObjectId` | Required | Reference to `users._id`; requester must be an authenticated Customer. | FR-CUS-011; Confirmed |
| `requestedRole` | `String` enum | Required | `Catering Manager` is the only supported privileged access request in MVP. | FR-CUS-011; Confirmed |
| `status` | `String` enum | Required | `Pending`, `Approved`, or `Rejected`. | FR-CUS-011, FR-ADM-002; Confirmed |
| `submittedAt` | `Date` | Required | Request submission time. | Technical Recommendation |
| `review` | Embedded document | Conditional | Admin decision metadata once reviewed. | Technical Recommendation |
| `review.decidedBy` | `ObjectId` | Conditional | Reference to Admin user. Only Admin may approve/reject. | FR-ADM-002; Confirmed |
| `review.decidedAt` | `Date` | Conditional | Decision timestamp. | Technical Recommendation |
| `review.note` | `String` | Optional | Optional decision note if approved by future policy; no required criteria are defined. | PENDING |
| `extraFields` | Embedded document | Optional | Reserved only for fields approved after SRS 8.3 is resolved. Do not invent documents or criteria. | PENDING |
| `createdAt` / `updatedAt` | `Date` | Required | Audit timestamps. | Technical Recommendation |

**Validation and integrity notes**

- Submission does **not** grant Manager access.
- Rejection leaves the user as `Customer`.
- Approval changes the user role only through an authorized Admin action.
- No uniqueness rule for multiple requests is assumed; duplicate/invalid request handling remains an implementation detail unless later approved.

---

### 6.3 `categories`

**Purpose:** Store catering categories used for package classification, public filtering, and Admin category management.

**Classification:** Confirmed need.

| Field | BSON Type | Required / Optional | Constraints, References, and Notes | Basis |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Primary key. | Technical Recommendation |
| `name` | `String` | Required | Non-empty category name. Unique-name policy is not confirmed. | FR-ADM-006; Confirmed need |
| `description` | `String` | Optional | Category description. | FR-ADM-006; Confirmed need |
| `imageOrIcon` | `String` | Optional | Image/icon reference. | FR-ADM-006; Confirmed need |
| `createdAt` / `updatedAt` | `Date` | Required | Audit timestamps. | Technical Recommendation |

**Validation and integrity notes**

- Admin CRUD is confirmed.
- A unique index on `name` is **not** added because name uniqueness is not confirmed.
- Hard deletion must consider existing package references; see Section 11.

---

### 6.4 `packages`

**Purpose:** Store manager-owned fixed-price catering packages with menu items embedded in the package document.

**Classification:** Confirmed need; field names and some flags are technical recommendations.

| Field | BSON Type | Required / Optional | Constraints, References, and Notes | Basis |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Primary key. | Technical Recommendation |
| `managerId` | `ObjectId` | Required | Reference to `users._id` for the owning Catering Manager. | FR-MGR-002/004; Confirmed |
| `categoryId` | `ObjectId` | Required | Reference to `categories._id`. | FR-MGR-002, FR-ADM-006; Confirmed need |
| `name` | `String` | Required | Package name used in cards/details. | FR-PUB-003/006; Confirmed |
| `shortDescription` | `String` | Required | Short description used in cards. | FR-PUB-003/004; Confirmed |
| `description` | `String` | Required | Full package description. | FR-PUB-006; Confirmed |
| `images` | `Array<String>` | Required | At least one image reference is recommended for card/detail requirements. | FR-PUB-003/006; Confirmed need |
| `pricePerPerson` | `Decimal128` | Required | Fixed price per person; backend validation must reject non-positive/invalid values. | BR-BOOK-001; FR-MGR-002; Confirmed |
| `minimumGuestCount` | `Int32` | Required | Minimum guest requirement; must be a positive integer. | FR-PUB-003/006, FR-DATA-002; Confirmed |
| `menuItems` | `Array<Embedded Document>` | Required | Embedded menu items; no separate Menu collection. | FR-MGR-003; Confirmed |
| `menuItems[].menuItemId` | `ObjectId` | Required | Stable identifier unique within the package for edit/remove operations. | Technical Recommendation |
| `menuItems[].name` | `String` | Required | Menu item name. | FR-PUB-006, FR-MGR-003; Confirmed |
| `menuItems[].description` | `String` | Optional | Short menu item description. | FR-PUB-006, FR-MGR-003; Confirmed need |
| `menuItems[].foodCategory` | `String` | Required | Example categories include Main Course, Appetizer, Dessert, Beverage; exact taxonomy not imposed. | FR-MGR-003; Confirmed need |
| `menuItems[].imageUrl` | `String` | Optional | Menu item image if available. | FR-PUB-006, FR-MGR-003; Confirmed need |
| `additionalInformation` | `String` | Optional | Additional package information. | FR-PUB-006, FR-MGR-002; Confirmed need |
| `isFeatured` | `Boolean` | Optional | Supports backend-sourced featured packages. Default `false` is a technical recommendation. | FR-PUB-003; Confirmed need / PENDING authority |
| `availabilityStatus` | Not defined | PENDING / reserved | Catering Manager-controlled package availability status for that Manager's own packages. Required concept from source requirement wording, but allowed values, transitions, listing/detail effects, and booking-availability effects remain PENDING. Do not invent values. | A L306; SRS 8.11; Confirmed concept / PENDING values |
| `visibility` | Not defined | PENDING / reserved | Admin-controlled package visibility across the platform. Required concept from source requirement wording, but allowed values, transitions, and public-listing/detail effects remain PENDING. Do not invent values. | A L386; SRS 8.11; Confirmed concept / PENDING values |
| `createdAt` / `updatedAt` | `Date` | Required | Audit timestamps. | Technical Recommendation |

**Validation and integrity notes**

- **Confirmed:** Menu items are part of the package record.
- **Confirmed:** Managers update only their own packages.
- **Confirmed:** `availabilityStatus` is managed by a Catering Manager only for own packages; `visibility` is managed by Admin platform-wide.
- **Confirmed:** Package price changes apply to future bookings only; existing booking snapshots must not change.
- **PENDING:** Allowed values, transitions, and exact effects of `availabilityStatus` and `visibility`; no public listing, detail visibility, booking availability, activation state, or cross-role control policy is confirmed.
- **Technical Recommendation:** Preserve `menuItemId` values during package edits where possible so historical references remain stable.

---

### 6.5 `bookings`

**Purpose:** Store customer booking requests, immutable booking-time pricing/package snapshots, booking status, event progress, and derived booking payment outcome.

**Classification:** Confirmed need; snapshot, history, and denormalized display fields are technical recommendations supporting confirmed requirements.

| Field | BSON Type | Required / Optional | Constraints, References, and Notes | Basis |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Primary key. | Technical Recommendation |
| `bookingReference` | `String` | Required | Backend-generated unique booking reference. | SRS 8.5; Technical Recommendation |
| `customerId` | `ObjectId` | Required | Reference to `users._id`; booking owner. | FR-CUS-002; Confirmed |
| `managerId` | `ObjectId` | Required | Reference to owning manager from the package. | FR-MGR-007; Confirmed |
| `packageId` | `ObjectId` | Required | Reference to `packages._id`; package deletion safeguards apply. | FR-CUS-002, FR-MGR-006; Confirmed |
| `pricingSnapshot` | Embedded document | Required | Immutable booking-time price/count/total snapshot. | BR-BOOK-003; Confirmed |
| `pricingSnapshot.pricePerPerson` | `Decimal128` | Required | Package price copied by the backend at booking creation. | FR-CUS-002, FR-PAY-002; Confirmed |
| `pricingSnapshot.guestCount` | `Int32` | Required | Guest count copied at booking creation; must satisfy package minimum at creation time. | FR-DATA-002; Confirmed |
| `pricingSnapshot.totalAmount` | `Decimal128` | Required | Backend-calculated `pricePerPerson × guestCount`; never client-supplied. | BR-BOOK-004; Confirmed |
| `pricingSnapshot.currency` | `String` | Required | Project business display currency, expected `BDT`. | BR-PLAT-001; Confirmed display currency |
| `pricingSnapshot.calculatedAt` | `Date` | Required | Snapshot creation timestamp. | Technical Recommendation |
| `event.eventDate` | `Date` | Required | Validated event date. | FR-CUS-002/003, FR-DATA-002; Confirmed |
| `event.eventType` | `String` | Required | Non-empty event type supplied with the booking request. No enum/controlled value set is defined; allowed values remain PENDING. | A L318, A L461; FR-CUS-002/003, FR-MGR-007; Confirmed field / PENDING values |
| `event.location` | `String` | Required | Event location text; exact structured format is an implementation detail. | FR-CUS-002; Confirmed need |
| `event.specialRequirements` | `String` | Optional | Customer special requirements/instructions. | FR-CUS-002; Confirmed need |
| `bookingStatus` | `String` enum | Required | `Pending`, `Confirmed`, `Rejected`, `Cancelled`. | BR-STAT-002; Confirmed |
| `eventProgress` | `String` enum | Required | `Not Applicable`, `Not Started`, `Preparation`, `In Progress`, `Completed`. | BR-STAT-003; Confirmed |
| `bookingPaymentOutcome` | `String` enum | Required | `Awaiting Payment` or `Paid`; backend-maintained summary derived from verified attempts. | SRS 7.3/7.4; Confirmed concept |
| `verifiedPayment` | Embedded document | Conditional | Set when a verified successful payment exists. | FR-PAY-007; Confirmed need |
| `verifiedPayment.paymentAttemptId` | `ObjectId` | Conditional | Reference to successful `paymentAttempts._id`. | Technical Recommendation |
| `verifiedPayment.amount` | `Decimal128` | Conditional | Must equal immutable snapshot total. | FR-PAY-006; Confirmed |
| `verifiedPayment.verifiedAt` | `Date` | Conditional | Backend verification timestamp. | Technical Recommendation |
| `packageSnapshot` | Embedded document | Required | Immutable historical package/menu/manager display data. | SRS 8.5, NFR-REL-002; Technical Recommendation |
| `packageSnapshot.packageName` | `String` | Required | Package name at booking time. | SRS 8.5; Confirmed need |
| `packageSnapshot.description` | `String` | Optional | Package/menu description at booking time. | SRS 8.5; Confirmed need |
| `packageSnapshot.categoryName` | `String` | Optional | Category name at booking time. | FR-PUB-006/SRS 8.5; Confirmed need |
| `packageSnapshot.menuItems` | `Array<Embedded Document>` | Required | Copy of included menu items at booking time; prevents historical detail loss. | SRS 8.5; Technical Recommendation |
| `packageSnapshot.managerBusiness` | Embedded document | Optional | Manager/business display snapshot at booking time. | SRS 8.5; Technical Recommendation |
| `customerSnapshot` | Embedded document | Optional | Minimal customer display/search snapshot (e.g., name). | FR-ADM-007/SRS 8.5; Technical Recommendation |
| `bookingStatusHistory` | `Array<Embedded Document>` | Optional | `from`, `to`, `changedAt`, `changedBy`; audit/support. | FR-CUS-006, NFR-MAI-002; Technical Recommendation |
| `eventProgressHistory` | `Array<Embedded Document>` | Optional | `from`, `to`, `changedAt`, `changedBy`; audit/support. | FR-CUS-006, NFR-MAI-002; Technical Recommendation |
| `createdAt` / `updatedAt` | `Date` | Required | Audit timestamps. | Technical Recommendation |

**Validation and integrity notes**

- **Confirmed:** At creation, the backend loads the package's current price, calculates the total, stores the immutable snapshot, and sets `bookingStatus = Pending`, `eventProgress = Not Applicable`.
- **Confirmed:** Each booking request must include a non-empty `event.eventType`; no enum is defined or enforced, and allowed values remain PENDING.
- **Confirmed/PENDING conflict note:** Source requirement wording that says a booking is marked `Completed` is represented here by `eventProgress = Completed` while `bookingStatus` remains `Confirmed`. No literal `Completed` booking status value is added.
- **Confirmed:** Client-supplied prices/totals are ignored or rejected.
- **Confirmed:** Customer cancellation is allowed only for own `Pending` bookings; success sets `Cancelled` and `Not Applicable`.
- **Confirmed:** Manager accept/reject is allowed only for own `Pending` bookings; accept sets `Confirmed`/`Not Started`; reject sets `Rejected`/`Not Applicable`.
- **Confirmed:** Event progress follows `Not Started -> Preparation -> In Progress -> Completed`; completion only from `In Progress`; Booking Status remains `Confirmed`.
- **Confirmed:** Payment eligibility requires `Confirmed` + `Completed` + no verified successful payment.
- **Technical Recommendation:** Treat `pricingSnapshot`, `packageSnapshot`, `customerId`, and `managerId` as immutable after creation except for controlled administrative correction approved in a future decision.
- **PENDING:** Exceptional booking lifecycle transitions beyond confirmed MVP rules; do not encode them as active policy.

---

### 6.6 `paymentAttempts`

**Purpose:** Store each payment initiation as a separate payment/transaction record with a backend-generated internal transaction ID and separately stored Stripe identifier.

**Classification:** Confirmed need; exact identifier field names and Stripe response shape remain PENDING.

| Field | BSON Type | Required / Optional | Constraints, References, and Notes | Basis |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Primary key. | Technical Recommendation |
| `internalTransactionId` | `String` | Required | Backend-generated, globally unique source-of-truth ID for this attempt; sent to Stripe during initiation. | BR-PAY-006/007/008; Confirmed |
| `bookingId` | `ObjectId` | Required | Reference to `bookings._id`. | FR-PAY-004; Confirmed |
| `customerId` | `ObjectId` | Required | Payer/customer reference. | FR-PAY-004; Confirmed |
| `managerId` | `ObjectId` | Required | Manager reference derived from booking for reporting/scoping. | FR-PAY-004/FR-MGR-012; Confirmed need |
| `amount` | `Decimal128` | Required | Full amount copied from `bookings.pricingSnapshot.totalAmount`; no partial amounts. | FR-PAY-002/003; Confirmed |
| `currency` | `String` | Required | `BDT` display/business currency; no Stripe settlement assumption. | BR-PLAT-001/002; Confirmed |
| `provider` | `String` enum | Required | `Stripe` for MVP. | FR-PAY-001; Confirmed |
| `paymentMethod` | `String` | Conditional | Payment method display is required in Manager and Admin transaction views where a method value is available. Exact stored/displayed values depend on the selected Stripe flow and remain PENDING. | A L340, A L409; FR-MGR-012, FR-ADM-008; Confirmed display need / PENDING values |
| `attemptStatus` | `String` enum | Required | `Pending`, `Paid`, `Failed`, `Refunded`. Successful, pending, failed, and refunded views are required where applicable; `Refunded` is tracking/display only. | A L410, A L439; FR-PAY-009, FR-ADM-008; Confirmed |
| `stripeIdentifier` | `String` | Optional | Logical placeholder for Stripe-provided transaction/payment identifier; must remain separate from `internalTransactionId`. Exact field name/format is PENDING. | SRS 8.10; Confirmed concept / PENDING details |
| `initiatedAt` | `Date` | Required | Attempt creation/initiation timestamp. | FR-PAY-004; Confirmed need |
| `verifiedAt` | `Date` | Conditional | Set only after successful backend verification. | Technical Recommendation |
| `failedAt` | `Date` | Conditional | Set when backend determines failure/invalid outcome. | Technical Recommendation |
| `verification` | Embedded document | Conditional | Backend verification evidence normalized by the service. | FR-PAY-006; Confirmed need |
| `verification.verifiedByBackend` | `Boolean` | Conditional | Must be true before `Paid` can be recorded. | NFR-SEC-003; Confirmed |
| `verification.verifiedAmount` | `Decimal128` | Conditional | Must exactly match immutable booking total. | FR-PAY-006; Confirmed |
| `verification.bookingReferenceChecked` | `Boolean` | Conditional | Confirms verification was correlated to correct booking. | FR-PAY-006; Confirmed need |
| `verification.internalIdMatched` | `Boolean` | Conditional | Confirms verification was correlated to correct internal attempt. | FR-PAY-006; Confirmed need |
| `verificationEvents` | `Array<Embedded Document>` | Optional | Idempotency/audit records for repeated redirects/webhooks/verification responses; exact provider event fields are PENDING. | NFR-REL-001; Technical Recommendation |
| `createdAt` / `updatedAt` | `Date` | Required | Audit timestamps. | Technical Recommendation |

**Validation and integrity notes**

- **Confirmed:** Every initiation creates a new attempt record with a unique internal transaction ID.
- **Confirmed:** Internal transaction ID is the source-of-truth identifier; Stripe identifier is separate when available.
- **Confirmed:** `Paid` is recorded only after backend verification; redirect/callback alone never marks `Paid`.
- **Confirmed:** `Failed` is recorded only after backend determination that the attempt failed or is invalid.
- **Confirmed:** Failed attempts remain in history and do not permanently fail the booking.
- **Confirmed:** After one verified successful attempt, booking payment outcome becomes `Paid` and further attempts are prevented.
- **Confirmed:** Duplicate redirects/webhooks/verification responses must be handled idempotently.
- **Confirmed/PENDING:** Manager and Admin transaction views must display `paymentMethod` where available and must include refunded-attempt views; exact method values and any refund workflow/authority remain PENDING.
- **PENDING:** Exact Stripe identifier field name, verification response shape, refund processing, and refund authority.
- **Technical Recommendation:** Use conditional/atomic updates so only one verified success can transition a booking from `Awaiting Payment` to `Paid`.

---

### 6.7 `reviews`

**Purpose:** Store one customer review per eligible completed booking.

**Classification:** Confirmed core rules; editing/deletion/moderation/visibility details remain PENDING.

| Field | BSON Type | Required / Optional | Constraints, References, and Notes | Basis |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Primary key. | Technical Recommendation |
| `bookingId` | `ObjectId` | Required | Unique reference to `bookings._id`; enforces one review per booking. | BR-REV-003; Confirmed |
| `customerId` | `ObjectId` | Required | Reference to review author; must own the booking. | BR-REV-001/004; Confirmed |
| `packageId` | `ObjectId` | Optional | Reference for reporting/display; can be derived from booking. | Technical Recommendation |
| `managerId` | `ObjectId` | Optional | Reference for reporting/display; can be derived from booking. | Technical Recommendation |
| `rating` | `Int32` | Required | Integer 1 to 5. | BR-REV-002; Confirmed |
| `text` | `String` | Optional | Written review text may be empty/omitted. | BR-REV-002; Confirmed |
| `createdAt` / `updatedAt` | `Date` | Required | Creation/update timestamps. | Technical Recommendation |
| `moderationOrVisibility` | Not defined | PENDING | Do not implement edit/delete/moderation/visibility or public-testimonial rules until SRS 8.7 is resolved. | SRS 8.7; PENDING |

**Validation and integrity notes**

- Own booking only; booking `eventProgress` must be `Completed`.
- Rating must be an integer from 1 to 5.
- Written text is optional.
- Payment success is not required before review.
- One review per booking is enforced by backend logic and a unique index.
- **Conditional/PENDING:** Testimonials are conditional ("if available"). A review is customer feedback and MUST NOT automatically become a public testimonial; any testimonial source, approval, or moderation rule remains PENDING.

---

### 6.8 `notifications`

**Purpose:** Store in-app notification history for customers.

**Classification:** Confirmed need and confirmed MVP event set.

| Field | BSON Type | Required / Optional | Constraints, References, and Notes | Basis |
|---|---|---|---|---|
| `_id` | `ObjectId` | Required | Primary key. | Technical Recommendation |
| `customerId` | `ObjectId` | Required | Recipient reference to `users._id`; customer can access only own notifications. | BR-NOTIF-003/004; Confirmed |
| `eventType` | `String` enum | Required | Only: `Booking Submitted`, `Booking Accepted`, `Booking Rejected`, `Event Progress Updated`, `Payment Successful`. | BR-NOTIF-001; Confirmed |
| `message` | `String` | Required | Stored user-facing notification content/context. | FR-UX-005; Confirmed |
| `readState` | `String` enum | Required | `Unread` or `Read`; new notifications start `Unread`. | BR-NOTIF-002; Confirmed |
| `createdAt` | `Date` | Required | Creation timestamp. | FR-UX-005; Confirmed |
| `readAt` | `Date` | Conditional | Set when customer marks the notification as `Read`. | FR-UX-007; Confirmed need |
| `context.bookingId` | `ObjectId` | Optional | Related booking reference when applicable. | FR-UX-005; Confirmed |
| `context.paymentAttemptId` | `ObjectId` | Optional | Related payment attempt for `Payment Successful` where useful. | Technical Recommendation |
| `updatedAt` | `Date` | Required | Update timestamp. | Technical Recommendation |

**Validation and integrity notes**

- No email/SMS records are created in MVP.
- Notifications are created only for the five confirmed event types.
- No quotation notification event type is added. The unresolved quotation-notification wording is preserved in Section 13 and must not be silently mapped to `Booking Submitted`.
- Customers may view both `Read` and `Unread` notifications and mark only their own as `Read`.

## 7. Example Documents

The following examples are illustrative MongoDB-style documents. Identifiers and values are placeholders.

### 7.1 User Example - Customer

```text
{
  _id: ObjectId("..."),
  email: "customer@example.com",
  name: "Example Customer",
  role: "Customer",
  profile: {
    contactNumber: "01XXXXXXXXX",
    imageUrl: "/images/profile/customer.png"
  },
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### 7.2 Package Example with Embedded Menu

PENDING `availabilityStatus` and `visibility` values are intentionally omitted from this example; no values are confirmed.

```text
{
  _id: ObjectId("..."),
  managerId: ObjectId("..."),
  categoryId: ObjectId("..."),
  name: "Wedding Elite Package",
  shortDescription: "Complete wedding catering package",
  description: "Fixed-price catering package with wedding menu selections.",
  images: ["/images/packages/wedding-elite-1.jpg"],
  pricePerPerson: Decimal128("500"),
  minimumGuestCount: 50,
  menuItems: [
    {
      menuItemId: ObjectId("..."),
      name: "Chicken Biryani",
      description: "Main course rice dish",
      foodCategory: "Main Course",
      imageUrl: "/images/menu/biryani.jpg"
    },
    {
      menuItemId: ObjectId("..."),
      name: "Mango Lassi",
      description: "Yogurt-based drink",
      foodCategory: "Beverage"
    }
  ],
  additionalInformation: "Menu shown is included in the fixed package price.",
  isFeatured: true,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

### 7.3 Booking Example with Immutable Snapshot

```text
{
  _id: ObjectId("..."),
  bookingReference: "BK-000123",
  customerId: ObjectId("..."),
  managerId: ObjectId("..."),
  packageId: ObjectId("..."),
  pricingSnapshot: {
    pricePerPerson: Decimal128("500"),
    guestCount: 100,
    totalAmount: Decimal128("50000"),
    currency: "BDT",
    calculatedAt: ISODate("...")
  },
  event: {
    eventDate: ISODate("..."),
    eventType: "Example event type",
    location: "Example event venue",
    specialRequirements: "Vegetarian meals for 10 guests"
  },
  bookingStatus: "Confirmed",
  eventProgress: "Completed",
  bookingPaymentOutcome: "Awaiting Payment",
  packageSnapshot: {
    packageName: "Wedding Elite Package",
    description: "Fixed-price catering package with wedding menu selections.",
    categoryName: "Wedding Catering",
    menuItems: [
      {
        menuItemId: ObjectId("..."),
        name: "Chicken Biryani",
        description: "Main course rice dish",
        foodCategory: "Main Course"
      }
    ],
    managerBusiness: {
      businessName: "Example Catering"
    }
  },
  customerSnapshot: {
    name: "Example Customer"
  },
  bookingStatusHistory: [
    {
      from: "Pending",
      to: "Confirmed",
      changedAt: ISODate("..."),
      changedBy: ObjectId("...")
    }
  ],
  eventProgressHistory: [
    {
      from: "Not Started",
      to: "Preparation",
      changedAt: ISODate("..."),
      changedBy: ObjectId("...")
    },
    {
      from: "Preparation",
      to: "In Progress",
      changedAt: ISODate("..."),
      changedBy: ObjectId("...")
    },
    {
      from: "In Progress",
      to: "Completed",
      changedAt: ISODate("..."),
      changedBy: ObjectId("...")
    }
  ],
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

This completed example keeps `bookingStatus` as `Confirmed` and sets `eventProgress` to `Completed`; no `Completed` booking-status value is introduced.

### 7.4 Payment Attempt Example

```text
{
  _id: ObjectId("..."),
  internalTransactionId: "TXN-CATERPRO-000456",
  bookingId: ObjectId("..."),
  customerId: ObjectId("..."),
  managerId: ObjectId("..."),
  amount: Decimal128("50000"),
  currency: "BDT",
  provider: "Stripe",
  attemptStatus: "Paid",
  stripeIdentifier: "STRIPE_IDENTIFIER_PLACEHOLDER",
  initiatedAt: ISODate("..."),
  verifiedAt: ISODate("..."),
  verification: {
    verifiedByBackend: true,
    verifiedAmount: Decimal128("50000"),
    bookingReferenceChecked: true,
    internalIdMatched: true
  },
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

This payment example omits `paymentMethod` because exact allowed values remain PENDING; transaction views display the method where available.

### 7.5 Review and Notification Examples

```text
{
  _id: ObjectId("..."),
  bookingId: ObjectId("..."),
  customerId: ObjectId("..."),
  rating: 5,
  text: "Excellent service and food quality.",
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

```text
{
  _id: ObjectId("..."),
  customerId: ObjectId("..."),
  eventType: "Payment Successful",
  message: "Payment for booking BK-000123 was successful.",
  readState: "Unread",
  createdAt: ISODate("..."),
  context: {
    bookingId: ObjectId("..."),
    paymentAttemptId: ObjectId("...")
  },
  updatedAt: ISODate("...")
}
```

## 8. Indexes and Constraints

The following indexes are part of the data design. Collection names and index names are technical recommendations; exact index creation strategy should be validated during implementation and performance testing.

| Collection | Index | Type | Purpose | Label |
|---|---|---|---|---|
| `users` | `{ email: 1 }` | Unique | Enforce unique email and support login/lookup. Better Auth may create an equivalent index. | Confirmed requirement |
| `users` | `{ role: 1 }` | Non-unique | Admin role/user management filters. | Technical Recommendation |
| `managerAccessRequests` | `{ userId: 1, status: 1, submittedAt: -1 }` | Non-unique | Customer/Admin request lists. | Technical Recommendation |
| `categories` | `{ name: 1 }` | Non-unique | Category lookup/search; no unique constraint because uniqueness is not confirmed. | Technical Recommendation |
| `packages` | `{ categoryId: 1, pricePerPerson: 1 }` | Non-unique | Category and price-range public queries. | FR-PUB-005 |
| `packages` | `{ managerId: 1, updatedAt: -1 }` | Non-unique | Manager-owned package lists. | FR-MGR-004 |
| `packages` | `{ isFeatured: 1 }` | Non-unique | Featured package retrieval. | FR-PUB-003 |
| `packages` | `{ name: "text", description: "text", shortDescription: "text" }` | Text | Backend package search. | FR-PUB-005 |
| `bookings` | `{ bookingReference: 1 }` | Unique | Stable booking reference lookup. | Technical Recommendation |
| `bookings` | `{ customerId: 1, createdAt: -1 }` | Non-unique | Customer booking history/dashboard. | FR-CUS-001/004 |
| `bookings` | `{ managerId: 1, bookingStatus: 1, "event.eventDate": 1 }` | Non-unique | Manager booking/request views. | FR-MGR-007/010 |
| `bookings` | `{ managerId: 1, eventProgress: 1 }` | Non-unique | Manager event management and completed-event queries. | FR-MGR-010/012 |
| `bookings` | `{ bookingStatus: 1, eventProgress: 1 }` | Non-unique | Status/progress distributions and filters. | FR-ADM-007, FR-ANL-002 |
| `bookings` | `{ bookingStatus: 1, eventProgress: 1, bookingPaymentOutcome: 1 }` | Non-unique | Completed bookings awaiting payment. | FR-ADM-009 |
| `bookings` | `{ packageId: 1 }` | Non-unique | Popular-package aggregation and package-deletion safeguards. | FR-ANL-002, FR-MGR-006 |
| `bookings` | `{ "customerSnapshot.name": "text", "packageSnapshot.packageName": "text" }` | Text | Admin/customer/manager search over denormalized snapshots. | Technical Recommendation |
| `paymentAttempts` | `{ internalTransactionId: 1 }` | Unique | Enforce globally unique backend transaction ID/source of truth. | Confirmed requirement |
| `paymentAttempts` | `{ bookingId: 1, createdAt: -1 }` | Non-unique | Attempt history per booking. | FR-CUS-008, FR-PAY-004 |
| `paymentAttempts` | `{ customerId: 1, createdAt: -1 }` | Non-unique | Customer payment history. | FR-CUS-008 |
| `paymentAttempts` | `{ managerId: 1, attemptStatus: 1, createdAt: -1 }` | Non-unique | Manager payment/revenue views. | FR-MGR-012 |
| `paymentAttempts` | `{ attemptStatus: 1 }` | Non-unique | Admin transaction status filters. | FR-ADM-008 |
| `paymentAttempts` | `{ bookingId: 1 }` with partial filter `{ attemptStatus: "Paid" }` | Unique partial | Prevent more than one verified `Paid` attempt per booking. | Technical Recommendation |
| `paymentAttempts` | `{ stripeIdentifier: 1 }` | Sparse unique | Correlate Stripe identifiers when present; exact field name is PENDING. | Technical Recommendation / PENDING |
| `reviews` | `{ bookingId: 1 }` | Unique | Enforce one review per booking. | Confirmed requirement |
| `reviews` | `{ customerId: 1, createdAt: -1 }` | Non-unique | Customer review history. | Technical Recommendation |
| `notifications` | `{ customerId: 1, readState: 1, createdAt: -1 }` | Non-unique | Customer read/unread notification history. | FR-UX-007 |
| `notifications` | `{ customerId: 1, eventType: 1, createdAt: -1 }` | Non-unique | Event-type filtering/reporting where needed. | Technical Recommendation |
| `notifications` | `{ "context.bookingId": 1 }` | Non-unique | Locate notifications related to a booking. | Technical Recommendation |

**Index notes**

- Ownership fields (`customerId`, `managerId`) must be included in role-scoped queries; indexes alone do not enforce authorization.
- Indexes on `packages.availabilityStatus` and `packages.visibility` are intentionally not defined because their allowed values and query rules remain PENDING.
- Unique `stripeIdentifier` behavior must be revisited when SRS 8.10 is resolved.

## 9. Aggregation and Query Considerations

### 9.1 General Rules

- **Confirmed:** Analytics are computed by backend aggregation pipelines, not by frontend calculation over downloaded records.
- **Confirmed:** Revenue Received includes only backend-verified successful payments. Failed attempts and completed bookings awaiting payment are not revenue.
- **Confirmed:** Booking Status, Event Progress, Payment Attempt Status, and Booking Payment Outcome are filtered and grouped separately.
- **Technical Recommendation:** Match on ownership/status fields early in pipelines, use denormalized snapshots for display, and use `$lookup` only when current user/category data is actually needed.

### 9.2 Customer Dashboard

From `bookings` filtered by `customerId`:

- Total bookings: count booking documents.
- Pending requests: count `bookingStatus = Pending`.
- Confirmed bookings: count `bookingStatus = Confirmed`.
- Completed events: count `eventProgress = Completed`.
- Recent booking summaries: project reference, package name, event date, guest count, total amount, booking status, event progress, and booking payment outcome.

From verified `paymentAttempts` filtered by `customerId`:

- Total amount paid: sum `amount` where `attemptStatus = Paid` and `verification.verifiedByBackend = true`.

### 9.3 Manager Dashboard

From `packages` and `bookings` filtered by `managerId`:

- Total packages: count packages owned by manager.
- Total booking requests: count bookings for manager-owned packages.
- Confirmed bookings: count `bookingStatus = Confirmed`.
- Completed events: count `eventProgress = Completed`.
- Completed events awaiting payment: `bookingStatus = Confirmed`, `eventProgress = Completed`, and no verified successful payment attempt.
- Revenue Received: sum verified `Paid` attempt amounts for manager bookings.

From `paymentAttempts` filtered by `managerId`:

- Payment records including failed/retried attempts, with `paymentMethod` displayed where available; exact method values remain PENDING.
- Successful, pending, failed, and refunded attempt views for monitoring/display; refund processing remains PENDING.
- Failed attempts shown separately and excluded from Revenue Received.

### 9.4 Admin Dashboard and Platform Reporting

From `users`:

- Total registered customers by role.
- Total catering managers by role.
- Manager/customer search by name or email.

From `packages`:

- Total packages.
- Platform package search/filter by category and price range.

From `bookings`:

- Total bookings.
- Total completed events (count where `eventProgress = Completed`).
- Total bookings per Catering Manager (group by `managerId`).
- Booking status distribution grouped by `bookingStatus` values only (no `Completed` booking status).
- Most popular packages by booking count using `packageId`/`packageSnapshot.packageName`.
- Platform-wide bookings filtered by customer snapshot, manager, event date, booking status, event progress, and `event.eventType` where supported.
- Admin review/handling of reported booking issues and inappropriate/fraudulent booking activity is a required responsibility; report data model and workflow remain PENDING.

From `paymentAttempts`:

- Platform Revenue Received from verified successful payments only.
- Monthly Revenue Received using verified/paid timestamps.
- Transaction monitoring by attempt status, including successful, pending, failed, and refunded views where applicable.
- Payment method display in transaction views where available; exact method values remain PENDING.
- Completed bookings awaiting payment by matching bookings without a verified successful attempt.

**PENDING:** If refund workflows are approved, Revenue Received calculation and reporting rules must be revisited.

## 10. Deletion and Historical Data Integrity

### 10.1 Packages

- **Confirmed:** Managers may delete their own packages only when historical booking records are not compromised.
- **Technical Recommendation:** Prefer blocking hard deletion of a package referenced by any booking. If an unreferenced package is deleted, booking snapshots remain unaffected.
- **PENDING:** Any soft-delete/hidden/inactive state depends on the unresolved `availabilityStatus`/`visibility` values and effects under SRS 8.11 and must not be invented.

### 10.2 Categories

- **Confirmed:** Admin category CRUD exists.
- **Technical Recommendation:** Restrict hard deletion of categories referenced by packages, or preserve category name snapshots in packages/bookings. No cascade delete is assumed.

### 10.3 Users

- No user hard-deletion workflow is confirmed.
- **Technical Recommendation:** Do not cascade-delete users referenced by bookings, packages, payment attempts, reviews, or notifications. Historical references and snapshots must remain intact.
- Role changes must not rewrite historical booking snapshots; current role is loaded from `users.role` for authorization.

### 10.4 Payment Attempts

- **Confirmed:** Failed attempts and retries remain in history.
- **Technical Recommendation:** Do not delete payment attempts in MVP. Auditability is a confirmed cross-cutting requirement.
- `Refunded` records may be retained/displayed where applicable, but refund processing is PENDING.

### 10.5 Reviews and Notifications

- Review editing/deletion/moderation is PENDING; no deletion behavior is implemented from this design.
- Notification deletion is not confirmed; only `Read`/`Unread` management is confirmed.

## 11. Security and Data Integrity Considerations

- **RBAC/ownership:** Every protected query must be scoped by role and ownership: customers by `customerId`, managers by `managerId`, Admins platform-wide. Database indexes support but do not replace authorization checks.
- **Better Auth integration:** Better Auth owns primary sessions and auth flows; Express verifies JWTs and loads current user role from MongoDB. Stale JWT role claims are not authoritative.
- **Field protection:** Client-supplied price, total, payment amount, booking status, event progress, payment attempt status, booking payment outcome, and role values are not trusted.
- **Package state authority:** `availabilityStatus` is Catering Manager-controlled for own packages and `visibility` is Admin-controlled platform-wide; exact values, transitions, and effects remain PENDING.
- **Role/account-state authority:** Role changes and manager activation/deactivation are Admin-only; Admin activation/deactivation is a confirmed responsibility. Current role is loaded from MongoDB. Exact `managerActive` storage semantics, session effects, authorization effects, and deactivation behavior remain PENDING.
- **Immutable snapshots:** Booking price/guest/total/package snapshots must not change when package prices or package content change.
- **Payment integrity:** `Paid` requires backend verification; redirect/callback data alone is insufficient. Duplicate processing is prevented through unique internal IDs, idempotency records, and conditional success transitions.
- **Auditability:** Status-change history, payment verification metadata, and timestamps support operational troubleshooting without storing secrets.
- **Issue/fraud boundary:** Admin issue/fraud responsibility is confirmed, but no report collection, status model, workflow, or resolution policy is modeled.
- **Testimonial boundary:** Reviews are not public testimonials by default; testimonial source/publication rules remain PENDING.
- **Quotation boundary:** No quotation collection, field, status, PDF artifact, or workflow is modeled; the source terminology conflict is preserved in Section 13.
- **Sanitization:** User-visible strings (names, descriptions, review text, notification messages) must be validated and safely rendered to reduce injection/XSS risk.
- **Secrets:** No Better Auth secrets, JWT signing material, Stripe secrets, Gemini keys, database credentials, tokens, or raw payment secrets are stored in these application documents.
- **Money:** Use a consistent numeric representation (`Decimal128` recommended) and BDT display currency; do not assume Stripe settlement/presentment support for BDT.
- **Environment separation:** Development/test/production MongoDB instances should be separate; Stripe Test Mode is the planned MVP integration environment.

## 12. Pending Decisions Preserved

| SRS ID | Status | Database Impact | Design Treatment |
|---|---|---|---|
| 8.1 | PENDING | Quotation terminology/artifact conflict | A L434 prohibits quotation/negotiation/advance/partial payment; A L501 requires quotation-submitted notification; A L601 lists optional PDF quotation. No quotation collection, field, status, PDF artifact, or workflow is added. Fixed-price/no-negotiation model is preserved; A L501 remains unresolved. |
| 8.2 | Partially resolved; exception matrix PENDING | Exceptional booking status transitions beyond confirmed MVP rules | Only confirmed values/transitions are stored/enforced. No confirmed-booking cancellation/refund/penalty/rescheduling fields are added. Completion is `eventProgress = Completed`; no `Completed` booking-status value is added. |
| 8.3 | Partially resolved; details PENDING | Manager-access request form fields, documents, criteria, audit details; Admin role changes and manager activation/deactivation | `managerAccessRequests` stores only minimal confirmed workflow fields; `extraFields` remains undefined. Admin-only role/account-state authority and activation/deactivation responsibility are confirmed; exact promotion criteria, audit metadata, `managerActive` storage semantics, session effects, authorization effects, and deactivation behavior remain PENDING. |
| 8.4 | Resolved | Google sign-up default role | `users.role` defaults to `Customer` for all new accounts. |
| 8.5 | Core resolved; route/presentation PENDING | Booking details fields and role-based access are confirmed | Required booking/package/menu/event/payment data is represented, including required `event.eventType`. Route strategy is not a database decision. |
| 8.6 | PENDING | Refund workflow and authority | `Refunded` is an attempt status for tracking/display where applicable; refunded views are required in Admin transaction monitoring. No refund initiation/approval fields or workflow are added. |
| 8.7 | Partially resolved; details PENDING | Review edit/delete/moderation/visibility/additional fields; public testimonial source/publication | Core review fields are defined; moderation/visibility fields are intentionally absent. Testimonials are conditional and reviews are not automatically public testimonials. |
| 8.8 | Resolved | In-app notification scope and states | Five event types, `Unread` initial state, customer ownership, and `Read` updates are represented. No quotation notification event type is added. |
| 8.9 | Partially resolved | Currency formatting/localization and Stripe support verification | `currency = BDT` is stored as business display currency; formatting and settlement assumptions are not added. |
| 8.10 | Partially resolved | Exact internal/Stripe identifier field names and Stripe response shape | Internal transaction ID is confirmed; `stripeIdentifier` is a logical placeholder and exact naming/shape remains PENDING. Payment method display is required where available; exact values remain PENDING. |
| 8.11 | PENDING | Package `availabilityStatus` vs `visibility` values and effects | Split confirmed: `availabilityStatus` is Catering Manager-controlled and `visibility` is Admin-controlled. No values, transitions, or listing/detail/booking effects are added. |
| A L318 / A L461 | PENDING | Booking event type allowed values | Required non-empty `event.eventType` is confirmed; no enum or controlled value set is added. |
| A L369 / A L375 | PENDING | Admin role changes and manager activation/deactivation details | Admin-only authority and activation/deactivation responsibility confirmed; exact promotion, audit, storage, session, authorization, and deactivation details remain PENDING. |
| FR-ADM-007 / A L404 / A L405 | PENDING | Admin issue/fraud data model and workflow | Responsibility confirmed; no report collection, status model, workflow, or resolution rule is modeled. |
| A L163 / FR-PUB-002 | PENDING | Public testimonial source/publication | Testimonials are conditional; reviews are not automatically public testimonials. |
| A L306 / A L386 | PENDING | Package availability vs visibility authority details | Manager-controlled availability and Admin-controlled visibility are separate; values and behavior remain PENDING. |

## 13. Conflicts and Assumptions Found

1. **Architecture note vs SRS/BR confirmation:** The architecture sequence note mentions a PENDING explicit Pending-state Event Progress value. The SRS and business rules confirm initial `eventProgress = Not Applicable` for new Pending bookings. This database design follows the SRS/BR value.
2. **Older overview wording:** The project overview contains older pending items that have since been resolved by the SRS/business rules (roles, notification mechanism, transaction IDs, review core rules). This design follows the latest SRS/BR decisions.
3. **Quotation terminology conflict:** A L434 states that no quotation, negotiation, advance payment, or partial payment system should be implemented. A L501 requires notifying customers when a quotation is submitted, and A L601 lists optional PDF quotation generation. The confirmed fixed-price/no-negotiation model is preserved. A L501 remains unresolved and must not be silently reinterpreted as `Booking Submitted`. No quotation collection, field, status, PDF artifact, or workflow is added.
4. **Payment gateway alternatives:** Older source wording mentions alternatives; the confirmed MVP gateway is Stripe. The `provider` field is fixed to `Stripe` for MVP.
5. **Currency vs Stripe eligibility:** BDT is the project display currency, but live Stripe merchant eligibility for the project's use case is not assumed.
6. **Better Auth schema details:** Exact Better Auth adapter/JWT plugin collection names, field names, and JWKS configuration are version-dependent and intentionally not invented.
7. **Money representation:** `Decimal128` is a technical recommendation for precise monetary storage; no fractional/currency formatting policy is invented.
8. **Logical collection names:** Collection names in this document are logical implementation names and can be aligned to Better Auth adapter conventions without changing the modeled relationships.
9. **Single-database assumption:** The SRS assumes a single MongoDB database for application data. This design uses one logical database model; separate dev/test/prod databases remain a deployment recommendation.
10. **Multiple-booking assumption:** A customer may have multiple bookings and historical records; the model supports a `1:N` customer-to-booking relationship.
11. **Profile field mapping:** Contact/profile fields are a technical mapping of the confirmed profile-update requirements because the SRS does not enumerate every allowed profile field.
12. **Booking completion terminology:** Source requirement lines A L38, L335, L344, L426, L427, and L436 describe the booking as marked `Completed`. The confirmed SRS/BR model uses `eventProgress = Completed` while `bookingStatus` remains `Confirmed`; no literal `Completed` booking status is added.
13. **Package state split:** Source requirement lines A L306 and A L386 distinguish Catering Manager availability status from Admin package visibility. This design preserves the split without inventing values or effects.
14. **Admin issue/fraud responsibility:** Source requirement lines A L404 and A L405 require Admin handling of reported booking issues and inappropriate/fraudulent activity. No report collection, workflow, status, or resolution policy is invented.
15. **Testimonials:** Source requirement line A L163 makes testimonials conditional ("if available"). Reviews are customer feedback and are not automatically public testimonials.
16. **Optional source features:** A L601 to A L604 are optional and excluded from MVP unless separately approved.

## 14. Requirement Traceability Summary

| Requirement Area | SRS / BR / Architecture Coverage | Primary Collections / Design Elements |
|---|---|---|
| Registration, unique email, default Customer role, Google sign-up role rule | FR-AUTH-001/003/004; BR-AUTH-001/002/003 | `users`, Better Auth-managed identity collections |
| Manager access approval | FR-CUS-011, FR-ADM-002/004; BR-AUTH-004/005 | `managerAccessRequests`, `users.role` |
| Admin role changes and manager activation/deactivation | A L369, A L375; FR-ADM-002/004 | `users.role`, reserved `users.managerActive`, `users.roleAudit`; exact storage/session/authorization/deactivation effects PENDING |
| Package availability vs visibility split | A L306, A L386; SRS 8.11; FR-MGR-002/004/005, FR-ADM-005 | `packages.availabilityStatus`, `packages.visibility`; values PENDING |
| Booking event type | A L318, A L461; FR-CUS-002/003, FR-MGR-007, FR-AI-002 | `bookings.event.eventType`; non-empty string, no enum |
| Booking completion terminology conflict | A L38, L335, L344, L426, L427, L436; SRS 7.1/7.2, FR-MGR-010/011 | Separate `bookingStatus`/`eventProgress`; no `Completed` booking status |
| Admin issue/fraud responsibility | A L404, A L405; FR-ADM-007 | Admin reporting notes; data model/workflow PENDING |
| Testimonials conditional | A L163; FR-PUB-002 | `reviews` with no automatic public testimonial; publication PENDING |
| Quotation terminology conflict | A L434, A L501, A L601; SRS 8.1 | No quotation collection, field, status, PDF artifact, or workflow |
| Payment method and refunded transaction display | A L340, A L409, A L410, A L439; FR-MGR-012, FR-ADM-008 | `paymentAttempts.paymentMethod`, `attemptStatus`; values/refund workflow PENDING |
| Platform-wide bookings per manager | A L565; FR-ANL-002 | Admin aggregation grouped by `managerId` |
| Role-based API/ownership enforcement | FR-AUTH-007/008/009; BR-AUTH-003; Architecture Sections 8/12 | Ownership fields, indexes, role-loaded-from-MongoDB design |
| Public packages and featured packages | FR-PUB-003/004/005/006 | `packages`, `categories`, embedded `menuItems` |
| Manager package CRUD and embedded menu | FR-MGR-002/003/004/005/006 | `packages`, deletion safeguards, embedded menu |
| Category CRUD | FR-ADM-006 | `categories` |
| Booking creation and immutable price snapshot | FR-CUS-002/003, FR-PAY-002, FR-DATA-002/003; BR-BOOK-001..005 | `bookings.pricingSnapshot`, backend-calculated total |
| Booking status vs event progress | FR-CUS-004/005/006, FR-MGR-008/010/011; BR-STAT-001..010 | Separate `bookingStatus` and `eventProgress` fields/history |
| Payment after completion | FR-CUS-007, FR-PAY-003/010; BR-PAY-001/002 | `bookings` eligibility fields, `paymentAttempts.amount` |
| Payment attempts, IDs, retries, verification, idempotency | FR-PAY-001/004/005/006/007/008/009; BR-PAY-003..013 | `paymentAttempts`, unique internal ID, separate Stripe identifier, partial Paid index |
| Transaction history/audit | FR-CUS-008, FR-MGR-012, FR-ADM-008, FR-DATA-004 | `paymentAttempts`, verification metadata |
| Reviews | FR-CUS-010; BR-REV-001..004 | `reviews`, unique `bookingId` |
| In-app notifications | FR-UX-005/006/007; BR-NOTIF-001..005 | `notifications`, event type enum, read state |
| Dashboard analytics | FR-ANL-001/002; FR-CUS-001; FR-MGR-001; FR-ADM-001 | Aggregation considerations and supporting indexes |
| Historical integrity | NFR-REL-002, FR-MGR-006, SRS 8.5 | Booking snapshots, deletion safeguards |
| Security/auditability | NFR-SEC-001..006, NFR-MAI-001/002 | Ownership-scoped queries, field protection, audit fields |

## 15. MVP Compliance Checklist

- [x] Users, packages, categories, bookings, payment attempts, reviews, and notifications designed.
- [x] Menu items embedded inside packages; no separate Menu collection.
- [x] Immutable booking-time price/guest/total snapshot defined.
- [x] Booking Status and Event Progress stored as separate fields.
- [x] Payment Attempt Status and Booking Payment Outcome modeled separately.
- [x] Unique internal transaction ID and separate Stripe identifier defined.
- [x] Failed attempts, retries, idempotency, and post-success prevention supported.
- [x] Ownership fields and query-supporting indexes included.
- [x] Aggregation/query considerations for customer, manager, and admin dashboards included.
- [x] Deletion safeguards and historical integrity addressed.
- [x] Better Auth session/JWT separation and MongoDB-current-role authority preserved.
- [x] Pending SRS decisions preserved as PENDING.
- [x] Required booking event type documented without an enum.
- [x] Manager-controlled availabilityStatus and Admin-controlled visibility documented as separate package states; values PENDING.
- [x] Booking completion wording conflict documented; no completed booking-status value added.
- [x] Admin issue/fraud responsibility documented with data model/workflow PENDING.
- [x] Platform-wide bookings-per-manager aggregation documented.
- [x] Testimonials documented as conditional and not derived automatically from reviews.
- [x] Quotation contradiction preserved; no quotation workflow or artifact added.
- [x] Admin-only role changes and manager activation/deactivation documented with reserved `managerActive` and exact storage/session/authorization/deactivation effects PENDING.
- [x] Payment method and refunded transaction display requirements documented with values/workflow PENDING.
- [x] Source-optional PDF quotation, email notifications, wishlist, and event calendar excluded from MVP unless approved.
