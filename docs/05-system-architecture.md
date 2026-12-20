# 05 - System Architecture

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro - Catering Service Management Platform |
| Document Title | System Architecture |
| Version | 0.1 (Draft) |
| Status | Draft (implementation-ready MVP architecture) |
| Source Basis | `docs/01-project-overview.md`, `docs/02-srs.md`, `docs/03-user-stories.md`, `docs/04-business-rules.md` |

## 2. Purpose and Scope

This document defines a practical, implementation-ready architecture for the CaterPro MVP. It describes the system structure, component responsibilities, key runtime flows, security/validation boundaries, environment configuration, and deployment shape.

The architecture is constrained by confirmed SRS and business-rule decisions. Where decisions are not confirmed, this document marks them as **PENDING** and does not invent policy.

### 2.1 Architecture Decision Labels

- **Confirmed:** Required by approved project docs / SRS / business rules.
- **Recommendation:** Practical implementation choice that supports confirmed requirements without changing business policy.
- **PENDING:** Requires business/technical confirmation before implementation is treated as final.

## 3. Architectural Summary (High-Level)

### 3.1 Confirmed Architecture Decisions

- CaterPro SHALL be implemented as a web application with a **Next.js (App Router)** frontend and an **Express.js** backend (**separate client and server applications**).
- The backend SHALL use **MongoDB** for application data persistence.
- Authentication and authorization SHALL use **Better Auth** (primary session management for registration/login/Google auth) with the **Better Auth JWT plugin** for JWKS-verifiable JWTs used by the Express API. Express SHALL verify JWTs and enforce **role-based access control (RBAC)** and resource ownership.
- Stripe SHALL be the selected payment gateway, with Stripe Test Mode planned for integration/testing.
- Gemini SHALL be used for the AI assistant integration, with API keys protected server-side.
- The system SHALL follow a **modular monolith** approach (not microservices).
- Frontend and backend SHALL be deployed as separate deployable units.

### 3.2 Recommended Architecture Style

- **Recommendation:** Use a modular monolith for the Express API (single deployable backend) with clear domain modules (auth/profile, packages, bookings, payments, notifications, reviews, admin, AI).
- **Recommendation:** Keep all business-rule enforcement (pricing snapshot, status transitions, RBAC/ownership, payment verification, review eligibility) in backend services.
- **Recommendation:** Use Next.js App Router for route grouping/layouts and server/client component composition, but treat the Express API as the authoritative business API.

## 4. System Context / Container Architecture

```mermaid
flowchart LR
    subgraph Users[Users]
        G[Guest]
        C[Customer]
        M[Catering Manager]
        A[Admin]
    end

    subgraph Client[Client Application - Next.js App Router]
        UI[UI Pages/Layouts/Components]
        AC[Auth Client Session Handling]
        APIClient[API Client / Fetch Wrapper]
    end

    subgraph Server[Server Application - Express Modular Monolith]
        API[API Routes / Controllers]
        MW[Auth/RBAC/Validation/Error Middleware]
        SVC[Domain Services]
        INT[Integration Adapters]
    end

    DB[(MongoDB)]
    BA[Better Auth]
    ST[Stripe API]
    GM[Gemini API]

    G --> UI
    C --> UI
    M --> UI
    A --> UI

    UI -->|Better Auth session handling| AC
    AC -->|JWT token via JWT plugin| APIClient
    UI --> APIClient
    APIClient -->|HTTPS JSON + Bearer JWT| API
    API --> MW --> SVC
    MW -->|Verify JWT using JWKS| BA
    SVC --> DB
    SVC --> INT
    INT --> ST
    INT --> GM
    AC <-->|Auth flows| BA
```

### 4.1 Component Responsibilities

| Component | Confirmed / Recommendation | Responsibilities |
|---|---|---|
| Next.js Client App | Confirmed | Public pages, auth pages, role dashboards, package browsing, booking/payment/notification/review UI, AI chat UI, loading/empty/error states. |
| Express API Server | Confirmed | Business API endpoints, validation, auth verification, RBAC/ownership checks, domain workflows, Stripe verification, AI proxy/orchestration. |
| MongoDB | Confirmed | Persist users/profiles/role-related records, packages/categories, bookings, payment attempts, notifications, reviews, and related operational data. |
| Better Auth | Confirmed | Registration/login/Google authentication and primary session management; configured JWT plugin (`jwt()` server plugin plus `jwtClient()` client plugin) exposes the documented token retrieval mechanism and JWKS endpoint for Express JWT verification. Role/authorization enforcement remains an Express application responsibility. |
| Stripe | Confirmed | Payment processing integration (Test Mode planned); backend verifies outcomes server-side. |
| Gemini | Confirmed | AI response generation using platform-provided context; called server-side only. |

## 5. Frontend Architecture (Next.js App Router)

### 5.1 Confirmed Frontend Responsibilities

- Render public marketing/discovery pages (home, all packages, package details, about, contact, blog if used) and auth pages.
- Provide role-aware navigation and protected dashboard experiences.
- Show loading, empty, error, and success feedback states.
- Collect user input and perform client-side validation for UX; backend remains authoritative.
- Never expose payment or AI secrets.
- Display BDT as project business display currency (formatting details PENDING).

### 5.2 Recommended App Router Structure

- **Recommendation:** Use route groups for clarity:
  - `app/(public)/...` for public pages
  - `app/(auth)/...` for login/register flows
  - `app/(dashboard)/customer/...`
  - `app/(dashboard)/manager/...`
  - `app/(dashboard)/admin/...`
- **Recommendation:** Use shared layouts for public and dashboard shells; keep role guards in layout/server boundary plus API-side enforcement.
- **Recommendation:** Use reusable UI components for package cards, status badges (Booking Status / Event Progress / Payment Attempt Status / Booking Payment Outcome), tables, filters, dialogs, and forms.
- **Recommendation:** Centralize API calls in a typed client wrapper that attaches auth token/session context and normalizes API errors.

### 5.3 Frontend Authorization Boundary (UI)

- **Confirmed:** UI route access must be role-aware and protected pages must redirect/deny unauthorized access.
- **Confirmed:** Frontend checks are UX-only; backend RBAC/ownership is mandatory.
- **PENDING:** SRS 8.5 route/presentation strategy for booking details (shared reusable page vs role-specific routes/redirect behavior). The UI must still satisfy role-based access and required booking-details content.

## 6. Backend Architecture (Express Modular Monolith)

### 6.1 Confirmed Backend Responsibilities

- Expose REST-style JSON APIs for MVP workflows.
- Validate all critical input server-side.
- Verify authentication (JWT/Better Auth integration) and enforce RBAC + resource ownership.
- Enforce booking/pricing/payment/review/notification business rules.
- Integrate with Stripe server-side and verify payment outcomes before marking paid.
- Integrate with Gemini server-side and protect API keys.
- Return consistent success/error responses.

### 6.2 Recommended Modular Structure

```text
server/
  src/
    app/                  # express app, middleware registration
    config/               # env, db, stripe, gemini, auth config
    modules/
      auth/               # auth integration, role/approval helpers
      users/              # profile/role-management endpoints
      packages/           # package/category CRUD + public listing queries
      bookings/           # booking creation/status/progress workflows
      payments/           # payment attempts, verification, idempotency
      notifications/      # in-app notification creation/read APIs
      reviews/            # review eligibility/create/list rules
      ai/                 # AI prompt/context orchestration
      dashboard/          # role-scoped aggregations
    middlewares/          # auth, rbac, ownership, validation, errors
    utils/                # response helpers, ids, time, logging
    types/                # shared backend types/interfaces
```

- **Recommendation:** Use `routes -> controllers -> services -> repositories/data-access` layering inside each module.
- **Recommendation:** Keep Stripe and Gemini behind adapter interfaces (e.g., `PaymentGateway`, `AIProvider`) to isolate SDK specifics.

### 6.3 Domain Service Responsibilities (Recommended)

| Module | Key Responsibilities (must enforce confirmed rules) |
|---|---|
| `auth/users` | Default Customer role on signup (including Google), block self-role elevation, Manager-access request handling, Admin-only role approval/change. |
| `packages` | Package/category CRUD, manager-owned package management, admin moderation, public listing/search/filter/sort/pagination via backend query. |
| `bookings` | Booking creation with immutable price snapshot, pending-only customer cancel, manager accept/reject, event progress transitions, role-scoped booking detail access. |
| `payments` | Payment eligibility checks, attempt creation with internal transaction ID, Stripe initiation, server-side verification/correlation, idempotent duplicate handling, retry rules, no manual paid override. |
| `notifications` | Create in-app notifications for 5 confirmed events only, unread default, customer-only read/mark-read access. |
| `reviews` | Enforce own-booking + Completed eligibility, rating 1-5, optional text, one review per booking, no payment-required rule. |
| `ai` | Build context from actual platform data, call Gemini server-side, return safe errors, never expose secrets or invent prices/availability. |
| `dashboard` | Role-scoped MongoDB aggregations (counts/revenue/awaiting payment) using verified-success payment definition. |

## 7. Data Access Architecture (MongoDB)

### 7.1 Confirmed Data Access Principles

- MongoDB is the application database (confirmed).
- Backend is the source of truth for business-rule enforcement.
- Stored records must support: immutable booking snapshot, payment attempt history, notification read/unread state, and review uniqueness.
- Revenue Received is calculated from backend-verified successful payments only.

### 7.2 Recommended Persistence Boundaries (Logical)

- **Recommendation (logical collections/entities):** `users`, `managerAccessRequests` (or equivalent), `packages`, `categories`, `bookings`, `paymentAttempts`, `notifications`, `reviews`.
- **Recommendation:** Store booking snapshot fields on the booking record (price per person at booking time, guest count, total amount, currency/display context as applicable) so future package changes do not affect existing bookings.
- **Recommendation:** Store each payment attempt as a separate record linked to booking/customer/manager context with internal transaction ID and (when available) Stripe transaction/payment identifier in separate fields.
- **Recommendation:** Store notification `readAt`/`isRead` style state (exact schema PENDING) and enforce per-user ownership queries.
- **Recommendation:** Enforce one-review-per-booking with a unique constraint/index at data layer plus service-level validation.

### 7.3 Pending Data-Model Decisions (No Policy Invention)

- **PENDING (SRS 8.10):** Exact internal/Stripe transaction identifier field names and Stripe verification response shape/fields to persist.
- **PENDING (SRS 8.11):** Package visibility/activation/booking-availability states and which state transitions are allowed.
- **PENDING (SRS 8.3):** Manager-access request document fields/criteria/timeline/audit fields.
- **PENDING (SRS 8.7):** Additional review fields/moderation metadata (if later approved).

## 8. Authentication, Session, and RBAC Architecture

### 8.1 Confirmed Decisions

- Better Auth is the selected authentication solution and manages registration, login, Google authentication, and the primary session.
- The Better Auth JWT plugin and client plugin SHALL be configured according to the installed Better Auth version (`jwt()` server plugin plus `jwtClient()` client plugin).
- The authenticated client obtains a JWT through the documented Better Auth JWT plugin token mechanism; JWT does **not** replace the primary Better Auth session.
- The client sends the JWT to Express using `Authorization: Bearer <token>`.
- Express verifies the JWT signature using Better Auth's JWKS endpoint and validates issuer, audience, and expiration before trusting the token identity context.
- Express then loads the user's current role from MongoDB and performs RBAC and resource-ownership checks; a potentially stale role claim in the JWT MUST NOT be the sole authorization source.
- The Better Auth Bearer plugin MUST NOT be used as a substitute for JWT verification in Express.
- Roles: `Customer`, `Catering Manager`, `Admin` (Guest is unauthenticated).
- New users default to `Customer` (including Google sign-up).
- No self-assigned/self-modified privileged roles.
- Manager access requires Admin-controlled approval and Admin role-change action.
- Resource ownership must be enforced server-side.

### 8.2 Recommended Integration Pattern

- **Recommendation:** Keep Better Auth session management and Express JWT verification conceptually separate: Better Auth owns browser session/auth flows; Express owns authoritative API authorization and business logic.
- **Recommendation:** Configure the Better Auth JWT plugin on the auth server and `jwtClient()` on the auth client, then use the documented token retrieval method (client token method or documented token endpoint/header mechanism for the selected version) for Express-bound requests.
- **Recommendation:** In Express JWT middleware, verify the bearer token against Better Auth JWKS (cache keys as appropriate; refresh when a different `kid` is observed), then validate issuer, audience, and expiration according to the selected Better Auth configuration/version.
- **Recommendation:** After JWT verification, load the current user/role/ownership context from MongoDB; do not rely on role claims embedded in the JWT as the only authorization source.
- **Recommendation:** Apply middleware order: `authenticate (Bearer JWT verification) -> authorizeRole (current MongoDB role) -> validateRequest -> controller -> service`.
- **Recommendation:** Keep token expiration, refresh behavior, revocation limitations, JWKS/key-rotation behavior, issuer/audience values, and exact plugin configuration values as implementation details to verify against the selected Better Auth version; do not invent them.
- **Recommendation:** Use resource-level ownership checks in services (not only route-level role checks) for bookings, notifications, payment history, profiles, and manager-owned packages.

### 8.3 Authentication / RBAC Flow

```mermaid
sequenceDiagram
    autonumber
    actor U as User (Guest/Customer/Manager/Admin)
    participant FE as Next.js App
    participant AUTH as Better Auth
    participant API as Express API
    participant MW as Auth/RBAC Middleware
    participant DB as MongoDB

    U->>FE: Register / Login (email+password or Google)
    FE->>AUTH: Start Better Auth session flow
    AUTH->>DB: Create/find user identity record
    AUTH-->>FE: Primary session established
    FE->>AUTH: Obtain JWT via JWT plugin/client plugin token mechanism
    AUTH-->>FE: JWT token

    Note over AUTH,DB: New accounts default to Customer role.<br/>No self-assigned Manager/Admin role.

    U->>FE: Request protected page/action
    FE->>API: API request with Authorization: Bearer JWT
    API->>MW: Verify JWT signature via Better Auth JWKS
    MW->>MW: Validate issuer, audience, expiration
    MW->>DB: Load current user role + ownership context
    Note over MW,DB: JWT role claims are not the sole authorization source.<br/>Current MongoDB role is authoritative.
    alt Invalid or missing JWT
        MW-->>FE: 401 Unauthorized
    else Authenticated but forbidden
        MW-->>FE: 403 Forbidden (role/ownership)
    else Authorized
        MW->>API: Attach verified identity/current role context
        API->>DB: Execute authorized business operation
        API-->>FE: Success response
    end
```

### 8.4 Authorization Boundaries (Confirmed)

| Actor | Allowed (MVP confirmed) | Not Allowed (MVP confirmed) |
|---|---|---|
| Guest | Public browsing (home/packages/details/about/contact), register/login | Protected dashboards, booking/payment/notification/review/admin/manager actions |
| Customer | Own dashboard/bookings/payments/notifications/profile/reviews; submit manager-access request; cancel own Pending booking; pay eligible completed booking | Access others' resources; self-assign Manager/Admin; pay before completion; mark paid manually |
| Catering Manager | Manage own packages/bookings/profile; accept/reject own Pending bookings; update allowed event progress; view own booking payment records | Access other managers' resources; change booking snapshot/pricing; mark bookings paid; approve roles |
| Admin | Platform-wide dashboard, users/role approvals, packages/categories, bookings, transactions/awaiting payments (as authorized) | Self-service bypass of RBAC rules; unverified payment confirmation; invent pending refund/package-visibility policies |

## 9. Booking and Payment Flow Architecture

### 9.1 Confirmed Booking/Payment Rules Reflected in Flow

- Fixed-price package model; no negotiation.
- Booking creation stores immutable price snapshot (price per person, guest count, total).
- Booking Status and Event Progress are separate.
- Customer may cancel own Pending booking only.
- Manager accepts/rejects Pending bookings; normal event progression to Completed is controlled.
- Full payment allowed only after Confirmed + Completed and no verified successful payment.
- Every payment attempt is a separate record with backend-generated unique internal transaction ID.
- Backend server-side Stripe verification is mandatory; redirect/callback alone never marks paid.
- Failed attempts remain in history; retry allowed; duplicate/post-success attempts prevented.

### 9.2 Booking + Payment Sequence

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    actor M as Catering Manager
    participant FE as Next.js Client
    participant API as Express API
    participant DB as MongoDB
    participant ST as Stripe

    C->>FE: Submit booking request (package, event details, guest count)
    FE->>API: POST booking request
    API->>DB: Load package + validate input
    API->>DB: Create booking (Pending) + immutable price snapshot/total
    Note over API,DB: Event Progress is Not Applicable until acceptance.<br/>Confirmed by SRS FR-CUS-002.
    API->>DB: Create in-app notification (Booking Submitted)
    API-->>FE: Booking created

    M->>FE: Accept/Reject pending booking
    FE->>API: PATCH booking decision
    API->>DB: Validate manager ownership + Pending state
    alt Accept
        API->>DB: Booking Status=Confirmed, Event Progress=Not Started
        API->>DB: Notification (Booking Accepted)
    else Reject
        API->>DB: Booking Status=Rejected, Event Progress=Not Applicable
        API->>DB: Notification (Booking Rejected)
    end
    API-->>FE: Decision result

    M->>FE: Update event progress (normal sequence)
    FE->>API: PATCH event progress
    API->>DB: Validate Confirmed + allowed transition only
    API->>DB: Save progress + Notification (Event Progress Updated)
    API-->>FE: Progress updated

    Note over C,ST: Payment is enabled only when Confirmed + Completed<br/>and no verified successful payment exists.

    C->>FE: Click Pay (full amount)
    FE->>API: POST payment initiation
    API->>DB: Validate eligibility + load immutable snapshot total
    API->>DB: Create payment attempt (Pending) + internal transaction ID
    API->>ST: Create payment/session with internal transaction ID
    ST-->>FE: Hosted payment/checkout flow
    C->>ST: Complete payment
    ST-->>FE: Redirect/callback (untrusted signal)

    FE->>API: Request verification/refresh status
    API->>ST: Server-side verification (Stripe-supported mechanism)
    ST-->>API: Verified payment result
    API->>DB: Correlate to internal attempt + amount/booking checks
    alt Verified success
        API->>DB: Mark attempt Paid + set booking payment outcome Paid
        API->>DB: Prevent further attempts + Notification (Payment Successful)
    else Verified failure/invalid
        API->>DB: Mark attempt Failed (history retained)
    end
    API-->>FE: Verified payment outcome
```

### 9.3 Payment Verification and Idempotency (Recommended)

- **Recommendation:** Implement a dedicated `paymentVerificationService` that accepts only server-verifiable identifiers and returns a normalized verification result.
- **Recommendation:** Use idempotency keys/unique constraints around internal transaction ID and Stripe identifier correlation to prevent duplicate success processing.
- **Recommendation:** Treat Stripe webhooks (if used) as an input to the same verification/idempotency service; do not create a separate "mark paid" path.
- **PENDING (SRS 8.10):** Exact Stripe identifier field names and verification response-shape details to store.

## 10. AI Integration Architecture (Gemini)

### 10.1 Confirmed Decisions

- Gemini is the selected AI provider for MVP (SRS decision) with secure backend API-key handling.
- AI requests/responses must be processed server-side.
- AI must use actual platform data and must not invent prices or availability.
- Frontend must show loading and graceful error states.

### 10.2 Recommended Request Flow

1. Next.js chat UI sends user prompt + optional structured filters (e.g., guest count/budget/event type) to Express AI endpoint.
2. Backend validates input and authenticates/authorizes request context as needed.
3. Backend retrieves relevant platform data (packages/categories/menu/pricing/availability-related fields that are actually stored and confirmed).
4. Backend builds a constrained prompt/context payload and calls Gemini using server-side API key.
5. Backend post-processes response for safe output shape (no secrets, no fabricated data claims beyond retrieved data).
6. Frontend renders response or a friendly fallback error.

- **Recommendation:** Log AI request metadata (latency/error type) without storing secrets or sensitive prompt data unnecessarily.

## 11. API Request/Response Flow and Contracts (Architecture-Level)

### 11.1 Standard Request Pipeline (Recommended)

`Client -> Route/Controller -> Auth Middleware -> RBAC/Ownership Middleware -> Validation -> Service -> Data/Integration Adapter -> Response Mapper -> Client`

### 11.2 Response Conventions (Recommended)

- **Recommendation:** Use a consistent JSON envelope:
  - Success: `{ success: true, data, meta? }`
  - Error: `{ success: false, error: { code, message, details? } }`
- **Recommendation:** Use standard HTTP status codes (`200/201/400/401/403/404/409/422/500`) consistently.
- **Recommendation:** Include pagination/filter metadata for list endpoints (packages/bookings/transactions/notifications).

### 11.3 Validation and Error Handling

- **Confirmed:** Frontend and backend validation are required.
- **Confirmed:** Backend is authoritative for all business-rule validation.
- **Recommendation:** Use schema validation (e.g., request DTO/schema validators) at route boundary and domain invariants in services.
- **Recommendation:** Centralize error handling with a global Express error middleware that:
  - maps known domain errors to safe client messages
  - hides stack traces/secrets in production
  - logs correlation/request IDs for debugging

## 12. Security Architecture

### 12.1 Confirmed Security Controls

- Better Auth JWT plugin JWTs are verified in Express by signature using Better Auth JWKS, with issuer, audience, and expiration validation.
- RBAC uses the current role loaded from MongoDB, not the JWT role claim alone; resource ownership checks are enforced server-side.
- Better Auth primary session handling and Express Bearer JWT verification remain conceptually separate; the Bearer plugin is not used as a substitute for JWT verification.
- Secrets in environment variables (no hardcoded secrets).
- Stripe/Gemini secrets server-side only.
- Backend server-side Stripe verification required.
- Prevent client-side price/amount tampering and manual paid-state manipulation.

### 12.2 Recommended Security Controls

- **Recommendation:** Strict CORS allowlist for deployed frontend origin(s).
- **Recommendation:** Rate limiting for auth, AI, and payment initiation endpoints.
- **Recommendation:** Helmet/security headers, request size limits, and structured logging.
- **Recommendation:** Idempotency and audit logging for payment verification events and role/booking/payment state changes.
- **Recommendation:** Do not log tokens, API keys, raw payment secrets, or sensitive personal data.

## 13. Environment Configuration

### 13.1 Confirmed Configuration Principles

- Use environment variables for secrets and environment-specific config.
- No secrets committed to source control.
- Separate client and server deployable units require separate env configuration.

### 13.2 Recommended Environment Variables (Names are implementation guidance)

**Client (Next.js)**
- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_AUTH_BASE_URL` (if needed by auth client)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (only if Stripe client-side redirect/library requires it)

**Server (Express)**
- `NODE_ENV`
- `PORT`
- `APP_URL` (frontend origin)
- `API_BASE_URL`
- `MONGODB_URI`
- `BETTER_AUTH_SECRET` / auth provider secrets (as required by Better Auth setup)
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (for Google auth)
- Better Auth JWT plugin verification config (`issuer`, `audience`, JWKS URL/endpoint, and expiration validation values as configured/versioned by the selected Better Auth setup; do not assume unverified defaults)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET` (if webhook verification is used)
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (optional/configurable)

**Note:** Exact auth env names, JWT token expiration/refresh behavior, revocation limitations, JWKS/key-rotation behavior, and issuer/audience values depend on the selected Better Auth version and JWT plugin configuration; verify against the selected version (reference: Better Auth JWT plugin documentation: https://better-auth.com/docs/plugins/jwt). Do not hardcode secrets or invent unverified configuration values.

## 14. Deployment Architecture

### 14.1 Confirmed Deployment Shape

- Separate deployable frontend and backend applications.
- Public HTTPS deployment.
- Stripe Test Mode planned for integration/testing.
- Refresh-safe routing and production-safe auth/payment flows required.

### 14.2 Recommended Deployment Topology

```mermaid
flowchart TB
    U[Users / Browsers] -->|HTTPS| FE[Next.js App Deployment]
    FE -->|HTTPS API calls| BE[Express API Deployment]
    BE --> DB[(MongoDB Database)]
    BE --> ST[Stripe]
    BE --> GM[Gemini API]
    BE --> AUTH[Better Auth services/configured providers]

    subgraph Ops[Operational Concerns]
        ENV[Environment Variables / Secrets]
        LOG[Logs / Monitoring]
    end

    ENV -.-> FE
    ENV -.-> BE
    BE -.-> LOG
    FE -.-> LOG
```

- **Recommendation:** Deploy Next.js and Express independently (e.g., Vercel for client and a Node-compatible host for API) with CORS and env vars configured per environment.
- **Recommendation:** Keep MongoDB as a managed database service; use separate dev/test/prod databases.
- **Recommendation:** Run Stripe in Test Mode for MVP testing; enable live mode only after eligibility/operational verification.

## 15. Observability and Reliability (Recommended)

- **Recommendation:** Structured request logging with request ID/correlation ID.
- **Recommendation:** Audit events for role changes, booking decisions, event progress changes, payment attempt creation/verification outcomes.
- **Recommendation:** Health check endpoint for API and startup checks for required env vars.
- **Recommendation:** Graceful timeout/error mapping for Stripe/Gemini external calls.

## 16. Pending Decisions / Conflicts to Preserve

### 16.1 Pending Decisions (from SRS / BR; must remain pending)

- **SRS 8.1 / BR note:** Quotation terminology/artifact decision (fixed-price, no negotiation is confirmed).
- **SRS 8.2:** Detailed booking lifecycle transition matrix beyond confirmed MVP rules and any confirmed-booking exception handling.
- **SRS 8.3:** Manager-access request form fields, required documents, approval criteria, processing timeline/audit details.
- **SRS 8.5:** Booking-details route/presentation strategy only (purpose, required details, and role-based access are resolved).
- **SRS 8.6:** Refund workflow and authority (`Refunded` status exists for tracking/display where applicable; workflow not confirmed).
- **SRS 8.7:** Review edit/delete/moderation/visibility rules and any additional review fields/UX.
- **SRS 8.9:** Currency formatting/localization and Stripe settlement/presentment support verification for BDT use case.
- **SRS 8.10:** Exact internal/Stripe transaction identifier field names and Stripe-specific verification response-shape details.
- **SRS 8.11:** Package visibility, activation, and booking-availability rules.

### 16.2 Conflicts / Cautions (No Policy Change)

- **Legacy reference conflict:** Older internal reference wording mentions quotation/negotiation/quotation notifications and SSLCommerz/Stripe as alternatives. Confirmed SRS/BR decisions take precedence: **fixed-price, no negotiation, no quotation workflow**, in-app-only 5 notification events, and **Stripe selected**.
- **Stripe/Bangladesh constraint:** BDT is the project display currency, but Stripe live merchant eligibility for Bangladesh is not confirmed/supported per SRS note; do not assume live Stripe processing availability.
- **Route strategy caution:** SRS 8.5 resolves booking-details access/content but leaves route/presentation as an implementation/architecture decision (PENDING) and must not be treated as a business-rule gap.

## 17. Architecture Compliance Checklist (MVP)

- [ ] Separate Next.js client and Express server deployed units
- [ ] Modular monolith backend (no microservices)
- [ ] MongoDB persistence and backend-owned business rules
- [ ] Better Auth + JWT verification + RBAC + ownership enforcement
- [ ] Immutable booking price snapshot stored at booking creation
- [ ] Booking Status and Event Progress separated
- [ ] Stripe Test Mode integration with mandatory server-side verification
- [ ] Internal transaction ID per payment attempt; Stripe ID stored separately
- [ ] Idempotent duplicate verification handling; no manual paid override
- [ ] Gemini server-side integration with protected API key
- [ ] Consistent validation/error handling and env-based secrets
- [ ] Pending SRS 8.x items preserved as PENDING

