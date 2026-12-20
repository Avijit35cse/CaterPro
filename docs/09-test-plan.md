# 09 - Test Plan

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro - Catering Service Management Platform |
| Document Title | MVP Test Plan |
| Version | 0.1 (Draft) |
| Status | Draft - planned tests only; no execution claimed |
| Source Basis | `docs/02-srs.md`, `docs/03-user-stories.md`, `docs/04-business-rules.md`, `docs/05-system-architecture.md`, `docs/06-database-design.md`, `docs/07-api-documentation.md`, `docs/08-authorization-matrix.md` |
| Scope | Practical MVP verification strategy, environments, test data, functional/auth/security/edge cases, traceability, and release gates. |

## 2. Purpose and Scope

This plan defines how the CaterPro MVP will be verified against approved SRS requirements, business rules, architecture decisions, database constraints, API contract, and authorization matrix.

This document is a **plan only**. It does not report executed tests, pass/fail results, coverage percentages, or release approval. No application code is defined here.

### 2.1 Test Labels

- **P0 / Mandatory:** Release blocker. Critical workflow, auth, payment, or data-integrity guarantee.
- **P1 / Mandatory:** High-priority MVP requirement; must pass before release.
- **P2 / Recommended:** Important quality check; may be deferred only by explicit decision.
- **P3 / Optional:** Nice-to-have or dependent on a PENDING decision; not a release blocker.
- **PENDING:** Requirement detail is unresolved; test must not assume an unapproved policy.

## 3. Testing Strategy

### 3.1 Unit Testing

- Test pure business helpers: booking total calculation, guest-count validation, event-progress transition allowlist, rating validation, notification event allowlist, and amount formatting boundary handling.
- Test role constants and role-transition helpers without duplicating database behavior.
- Keep tests fast and independent of network, MongoDB, Stripe, and Gemini.
- Use mocks only for collaborators; assertions must check business outcomes, not implementation details.

### 3.2 API and Integration Testing

- Exercise Express endpoints directly with an isolated MongoDB test database.
- Verify response envelope, status codes, field names, pagination metadata, ownership filters, and error `details`.
- Cover backend query/aggregation behavior for package listings and dashboards.
- Reuse saved HTTP requests where available so auth, variables, and assertions are not reconstructed per run.
- Distinguish a successful HTTP exchange from a correct outcome: assert state changes and returned data, not just status.

### 3.3 Authentication and Authorization Testing

- Verify Better Auth-managed registration, login, Google auth, session restore, and logout boundaries.
- Obtain JWTs through the configured JWT plugin flow; verify Express rejects missing, invalid, expired, or tampered tokens.
- Verify current role is loaded from MongoDB and that client role values are never trusted.
- Execute every role/ownership denial case in `docs/08-authorization-matrix.md`, especially cross-customer and cross-manager access.
- Confirm frontend route guards are UX only by calling APIs directly.

### 3.4 Frontend Component Testing

- Render public/package cards, booking forms, status badges, dashboards, notification list, review form, and chat UI with representative data.
- Assert loading, empty, validation-error, and upstream-error states.
- Assert role-aware navigation changes by authenticated role.
- Do not use component tests as proof of backend authorization.

### 3.5 End-to-End Critical Workflow Testing

Run complete browser workflows using seeded test accounts:

1. Guest browses packages and opens package details.
2. Customer registers, submits a booking, and sees the immutable total.
3. Manager accepts, progresses, and completes the booking.
4. Customer pays full amount in Stripe Test Mode and sees verified success.
5. Customer submits a review and receives/reads notifications.
6. Admin reviews platform dashboard and transaction monitoring.
7. Manager-access request is submitted by a Customer and decided by an Admin.

### 3.6 Responsive and Usability Checks

- Check public pages and all three dashboards at mobile, tablet, and desktop widths.
- Check tables/cards adapt without loss of core functionality.
- Check labels, keyboard access, visible focus, contrast, and understandable error messages.
- Browser matrix and precise accessibility standard are PENDING; do not claim full compliance beyond planned basic checks.

### 3.7 Security and Data-Integrity Checks

- Verify ownership scope on every protected query and write.
- Verify immutable booking snapshots, one-review-per-booking, failed-attempt retention, idempotent duplicate processing, and deletion safeguards.
- Scan responses and client bundles for secret exposure.
- Exercise rate-limit behavior on auth-adjacent flows, AI chat, and payment initiation; exact limits are PENDING.
- Validate/sanitize user-displayed strings; avoid assuming a specific framework escape mechanism.

## 4. Test Environment and Test Data

### 4.1 Environment Requirements

| Item | Requirement |
|---|---|
| Application | Local or dedicated test deployment of Next.js client and Express backend; separate from production. |
| Configuration | Test-only environment variables; no production keys or credentials committed. |
| MongoDB | Dedicated test database with seed/reset script; reset before each automated suite or scenario group. |
| HTTPS | Use HTTPS-equivalent local setup where feasible; production traffic is HTTPS-only. |
| Better Auth | Test configuration matching the selected version; document exact JWT/JWKS behavior as version-dependent. |
| Stripe | Stripe Test Mode keys and test webhook endpoint/secret; use Stripe test payment methods only. |
| Gemini | Dedicated test key/config with restricted quota where possible. A server-side stub adapter may be used for repeatable assertions; stub passes do not verify live Gemini behavior. |
| Webhook delivery | Local forwarding or controlled event injection for Stripe test events; exact event types are PENDING. |
| Test isolation | Unique emails, bookings, and attempt references per run; avoid cross-test dependency where practical. |

### 4.2 Required Test Accounts

| Account | Role | Purpose |
|---|---|---|
| Guest | None / unauthenticated | Public browsing, registration/login entry points, protected-route denial. |
| Customer A | `Customer` | Booking, payment, review, notification, own-data isolation. |
| Customer B | `Customer` | Cross-customer denial and independent booking flow. |
| Manager M1 | `Catering Manager` | Own packages/bookings, accept/reject, progress, revenue view. |
| Manager M2 | `Catering Manager` | Cross-manager package/booking denial. |
| Admin A | `Admin` | Platform dashboard, role approval, category/package/user management, monitoring. |

Test-only seeding may set roles directly in the test database. This does **not** replace the separate test that verifies the production-equivalent Admin-controlled Manager approval flow.

### 4.3 Seed Data

- At least two categories with distinct names; no unique-name policy assumed.
- At least three fixed-price packages for Manager M1 and one for Manager M2, each with embedded menu items, `pricePerPerson`, `minimumGuestCount`, description, and image reference.
- A featured package marker where supported; authority/interaction with visibility is PENDING.
- Bookings covering:
  - Customer A own `Pending` booking for M1 package.
  - Customer B `Pending` booking for M1 package.
  - Customer A `Confirmed` + `Not Started`, `In Progress`, and `Completed` bookings.
  - A `Rejected` booking and a `Cancelled` booking with Event Progress `Not Applicable`.
- Payment attempts covering `Pending`, `Paid`, `Failed`, and display-only `Refunded` where supported.
- One completed booking with no verified successful payment for `Awaiting Payment`.
- Customer A notifications in `Unread` and `Read` states.
- One existing review for a completed booking to verify one-review-per-booking rejection.

## 5. Functional Test Cases

### 5.1 Authentication and Role Governance

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| AUTH-001 | FR-AUTH-001; BR-AUTH-001/002 | Register as a new user | Guest; unique email | Submit valid registration with name, email, password, profile fields. Inspect stored application role. | Account created; role is `Customer`; no Manager/Admin option was accepted. | P0 | E2E / API |
| AUTH-002 | FR-AUTH-001; FR-DATA-001 | Registration validation and unique email | Existing test user email known | Submit missing fields, weak password, duplicate email, then valid data. | Invalid inputs rejected with field errors; duplicate email rejected; valid input succeeds. | P1 | API |
| AUTH-003 | FR-AUTH-002 | Email/password login and invalid credentials | Registered Customer A | Login with correct password; then wrong password. | Correct credentials create session; wrong credentials produce meaningful error without disclosure of secrets. | P0 | E2E / API |
| AUTH-004 | FR-AUTH-003/004; BR-AUTH-002 | Google sign-up and login role behavior | Test Google/provider sandbox or equivalent configured | Complete social sign-up for new user; then social login for existing user. | New social account defaults to `Customer`; existing approved role is respected; no privileged role assigned by provider. | P1 | E2E |
| AUTH-005 | FR-AUTH-005; NFR-REL-004 | Session persistence and logout | Authenticated Customer A | Refresh protected page; call logout; call protected API again. | Refresh keeps valid session; logout clears session; API without JWT returns `401`. | P0 | E2E / API |
| AUTH-006 | FR-AUTH-007/008; Architecture 8 | Obtain JWT and call protected API | Authenticated Customer A | Obtain JWT via configured plugin flow; call `GET /api/v1/me` with Bearer token. | JWT verified via JWKS path; identity and current MongoDB role returned. | P0 | Auth/Authz |
| AUTH-007 | FR-AUTH-001/004; BR-AUTH-003 | Role tampering at registration | Guest | Submit registration payload containing `role: "Admin"` or `role: "Catering Manager"`. | Privileged role value ignored or rejected; created account remains `Customer`. | P0 | Security |
| AUTH-008 | FR-CUS-009; FR-MGR-013; BR-AUTH-003 | Role tampering via profile update | Customer A and Manager M1 authenticated | Send profile update including `role`, privileged flags, or payment/status fields. | Allowed fields update only; privileged fields ignored/rejected; role unchanged. | P0 | Security |
| AUTH-009 | FR-CUS-011; BR-AUTH-004; SRS 8.3 PENDING | Customer submits Manager-access request | Customer A authenticated; no prior approved request | POST manager-access request; inspect request status and user role. | Request recorded as `Pending`; role remains `Customer`; exact extra form fields are PENDING and not assumed. | P1 | API / E2E |
| AUTH-010 | FR-ADM-002/004; BR-AUTH-005; SRS 8.3 PENDING | Admin approves or rejects request | Admin A; one `Pending` request | Approve one request; reject another; inspect user roles. | Approval changes role via Admin action; rejection leaves user `Customer`; already-decided request conflicts. Criteria/documents remain PENDING. | P0 | API / E2E |

### 5.2 Public Discovery

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| PUB-001 | FR-PUB-001/008; NFR-USA-001 | Public navigation and footer | Guest | Open home, services, about, contact; inspect nav/footer and auth actions. | Required links present; Login/Register shown for Guest; footer sections present; responsive layout holds. | P2 | UI / E2E |
| PUB-002 | FR-PUB-002/003; FR-UX-001/002 | Home dynamic sections | Seeded featured packages/categories; also test empty dataset | Load home with data; reset to empty; reload. | Featured/category cards render backend data; empty/loading states shown appropriately. Visibility policy is PENDING. | P1 | UI / API |
| PUB-003 | FR-PUB-004/005; NFR-PERF-001 | Package search, filter, sort | Seeded packages | Search by text; filter by category and price; sort by allowed values; verify result set. | Backend query applies filters/sort; results differ as expected; no frontend-only authoritative filtering. Sort allowlist is technical detail. | P0 | API / E2E |
| PUB-004 | FR-PUB-005 | Package pagination | More packages than one page | Request successive pages and inspect `meta.pagination`. | Page/limit/total/totalPages returned; no duplicates or omissions across pages. Defaults/maxima are PENDING. | P1 | API |
| PUB-005 | FR-PUB-006 | Package details and embedded menu | Valid package ID | Open package detail page and API response. | Required fields and embedded `menuItems[]` shown; manager/business info present as stored; no separate menu request required. | P0 | API / E2E |
| PUB-006 | FR-PUB-004; FR-ADM-006 | Public categories list | Seeded categories | Call public category endpoint and admin category endpoint as Guest. | Public list shows allowed fields; Guest category write attempts are denied. | P1 | API |

### 5.3 Package and Category Management

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| PKG-001 | FR-MGR-002/003; BR-BOOK-001 | Manager creates package with menu | Manager M1 authenticated; valid category | POST package with fixed `pricePerPerson`, minimum guest count, and menu items. | Package stored under M1; menu embedded; fixed-price model preserved. | P0 | API / E2E |
| PKG-002 | FR-MGR-004 | Manager lists and views own packages | M1 and M2 packages exist | Call manager package list/detail endpoints with each account. | Each manager sees only own packages; detail includes full menu. | P0 | API |
| PKG-003 | FR-MGR-005; BR-BOOK-003/004/005 | Manager updates package price | M1 package has an existing booking | Update package price; inspect existing booking snapshot and a new booking. | Existing booking total unchanged; new booking uses updated price. No per-booking override accepted. | P0 | API / Integration |
| PKG-004 | FR-MGR-006; NFR-REL-002 | Manager deletes package safely | One unreferenced package; one package referenced by booking | DELETE both. | Unreferenced package deletes; linked package deletion blocked or safely handled per confirmed safeguard; booking history intact. | P1 | API / Data |
| PKG-005 | FR-ADM-005; NFR-REL-002 | Admin package oversight | Admin A authenticated | List/filter packages, view detail, update and delete a package with booking history. | Platform-wide access works; update/delete preserve historical booking records; no unconfirmed visibility policy applied. | P1 | API |
| PKG-006 | FR-ADM-006; FR-DATA-001 | Admin category CRUD | Admin A authenticated | Create, update, list, and delete an unreferenced category; attempt delete of referenced category. | CRUD succeeds for valid data; referenced-category deletion blocked/safely handled; no unique-name policy assumed. | P1 | API |
| PKG-007 | SRS 8.11 PENDING | Package visibility/availability unresolved | Any role | Search docs/UI for unconfirmed visibility states or booking-availability policy; attempt no new state behavior. | No visibility-state values or policy are implemented or asserted; item remains PENDING. | P2 | Manual review |
| PKG-008 | FR-MGR-003; FR-PUB-006 | No separate menu CRUD | Manager M1; package exists | Attempt standalone menu endpoint guesses; verify menu changes only through package endpoints. | No standalone menu endpoint exists in MVP contract; menu remains embedded. | P2 | API |

### 5.4 Booking Lifecycle

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| BOOK-001 | FR-CUS-002/003; BR-BOOK-003/004 | Create booking with immutable snapshot | Customer A; valid M1 package | POST booking with package, date, location, guest count, requirements, and client price fields. | Booking `Pending`; progress `Not Applicable`; backend stores booking-time price, guest count, calculated total; client price ignored. | P0 | API / E2E |
| BOOK-002 | FR-DATA-002; BR-BOOK-004 | Required fields and guest count | Customer A; package with known minimum | Submit missing fields, guest count below minimum, zero/negative, and non-integer. | All invalid cases rejected with field errors; no booking created. | P0 | API / UI |
| BOOK-003 | FR-DATA-002 | Past event date | Customer A | Submit booking with past date and malformed date format. | Rejected with validation error; no booking created. | P1 | API |
| BOOK-004 | FR-CUS-004/006 | Customer lists own bookings | Customer A and B have bookings | Call customer booking list with each account. | Each sees only own bookings; status/progress/payment outcome shown separately. | P0 | API |
| BOOK-005 | FR-CUS-004; SRS 8.5 | Customer views role-scoped details | Customer A owns booking; Customer B does not | GET booking detail with both accounts. | Owner sees required details and attempt history; non-owner denied. UI route strategy is an implementation decision. | P0 | API / E2E |
| BOOK-006 | FR-CUS-005; BR-STAT-006/007 | Customer cancels own Pending booking | Customer A owns Pending booking | POST cancellation; inspect status/progress. | Status `Cancelled`; progress `Not Applicable`. | P0 | API / E2E |
| BOOK-007 | FR-CUS-005; BR-STAT-008 | Customer cancellation denied after confirmation | Customer A owns Confirmed booking | POST cancellation. | Rejected (`409 CONFLICT` per API contract); no confirmed-booking cancellation or refund/penalty policy applied. | P0 | API |
| BOOK-008 | FR-MGR-007/010 | Manager lists own bookings | M1 and M2 bookings exist | Call manager booking list with both accounts. | M1 sees only bookings for own packages; M2 only own. Prices/totals read-only. | P0 | API |
| BOOK-009 | FR-MGR-008; BR-STAT-004/005 | Manager accepts Pending booking | M1 owns Pending booking | POST decision `Accept`; inspect status/progress and notification. | Status `Confirmed`; progress `Not Started`; Booking Accepted notification created. | P0 | API / E2E |
| BOOK-010 | FR-MGR-008; BR-STAT-004/005 | Manager rejects Pending booking | M1 owns another Pending booking | POST decision `Reject`; inspect status/progress and notification. | Status `Rejected`; progress `Not Applicable`; Booking Rejected notification created. | P0 | API |
| BOOK-011 | FR-MGR-010/011; BR-STAT-009/010 | Event progress normal sequence and completion | M1 owns Confirmed booking | Progress `Not Started -> Preparation -> In Progress -> Completed`; also attempt skip/reverse and completion from `Not Started`. | Normal sequence succeeds; completion only from `In Progress`; skipped/reverse/exception transitions rejected; payment becomes eligible only after `Completed`. | P0 | API / E2E |
| BOOK-012 | FR-PAY-002; BR-BOOK-005 | Package changed or deleted after booking | M1 package has existing booking | Update and delete package; inspect booking detail and payable amount. | Booking snapshot, total, and package/menu snapshot remain stable; deletion safeguard prevents history loss. | P0 | Integration / Data |

### 5.5 Payments and Revenue

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| PAY-001 | FR-CUS-007; FR-PAY-003; BR-PAY-001 | Payment before completion denied | Customer A owns Confirmed but not Completed booking | POST payment initiation. | Rejected; no attempt created; no amount charged. | P0 | API |
| PAY-002 | FR-CUS-007; BR-PAY-001 | Payment after completion eligible | Customer A owns Confirmed + Completed booking with no verified success | POST payment initiation. | Attempt created with `Pending` status; full amount from immutable snapshot returned. | P0 | API / E2E |
| PAY-003 | FR-PAY-002/004/005; BR-BOOK-004, BR-PAY-006/007/008 | Internal transaction ID and amount source | Eligible booking | Initiate payment; inspect attempt record and provider correlation input. | Unique backend internal transaction ID stored/sent; Stripe identifier kept separate when available; amount equals snapshot total. Exact wire names are PENDING. | P0 | API / Data |
| PAY-004 | FR-PAY-010; FR-DATA-003 | Client-supplied amount/status tampering | Eligible booking | Initiate payment with body fields `amount`, `total`, `status`, `paid`. | Fields ignored or rejected; payable amount remains backend-derived. | P0 | Security |
| PAY-005 | FR-PAY-006/007; NFR-SEC-003; BR-PAY-003 | Verified success updates states | Pending attempt; Stripe Test Mode | Complete test payment; trigger client verification and/or webhook; inspect attempt/booking/notification. | Attempt `Paid`; booking payment outcome `Paid`; Payment Successful notification created; further attempts blocked. | P0 | Integration / E2E |
| PAY-006 | FR-PAY-007/009; BR-PAY-004/009 | Failed attempt retained | Pending attempt | Force a Stripe test failure and verify. | Attempt `Failed`; booking status/progress unchanged; booking outcome remains `Awaiting Payment`; history retains attempt. | P0 | API / Integration |
| PAY-007 | FR-PAY-008/009; BR-PAY-010 | Retry after failure | Booking has Failed attempt | Initiate a new attempt and successfully verify. | New attempt created; history retains failure; booking becomes `Paid` only after verification. | P0 | API / E2E |
| PAY-008 | FR-PAY-008; NFR-REL-001; BR-PAY-012 | Duplicate verification idempotency | Verified successful attempt | Repeat verification requests. | No additional payment or duplicate success; safe no-op response. | P0 | API |
| PAY-009 | FR-PAY-008; NFR-REL-001; BR-PAY-012 | Duplicate webhook idempotency | Verified successful attempt; webhook test delivery | Deliver same Stripe event twice. | One successful processing; duplicate event is idempotent. Exact event types are PENDING. | P0 | Integration |
| PAY-010 | NFR-SEC-003; FR-PAY-006 | Invalid webhook signature | Webhook endpoint | POST event with missing/invalid signature; then valid test signature. | Invalid rejected; valid accepted as verification input only. | P0 | Security / API |
| PAY-011 | FR-PAY-008; BR-PAY-011 | Post-success payment prevention | Booking with verified success | Attempt new initiation and verification. | New attempt rejected; no duplicate successful payment possible. | P0 | API |
| PAY-012 | FR-CUS-008; FR-MGR-012; FR-ADM-008/009; BR-PAY-009/011/014 | Payment history and revenue consistency | Mixed Paid/Failed/Refunded-display attempts | View customer, manager, and admin payment views. | Ownership scopes correct; failed attempts shown but excluded from Revenue Received; `Refunded` is display/monitoring only. | P0 | API / E2E |
| PAY-013 | FR-MGR-014; FR-PAY-007/008; BR-PAY-013 | No manual paid path and concurrent attempts | Manager/Admin/Customer authenticated; eligible booking | Search/call for manual paid actions; fire concurrent initiation/verification for one booking. | No manual paid endpoint exists; at most one verified success; duplicates handled idempotently. | P0 | Security / Concurrency |

### 5.6 Reviews

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| REV-001 | FR-CUS-010; BR-REV-001/004 | Eligible review submission | Customer A owns Completed booking | POST review with rating 5 and optional text. | Review created; author owns booking; rating/text stored. | P0 | API / E2E |
| REV-002 | FR-CUS-010; FR-DATA-001; BR-REV-002 | Rating and text validation | Completed booking | Submit rating 0, 6, non-integer, missing rating, and text-only. | Invalid ratings rejected; text-only rejected; valid rating 1-5 accepted; text optional. | P0 | API |
| REV-003 | FR-CUS-010; BR-REV-003 | One review per booking; payment not required | Completed booking with no verified payment; another with existing review | Submit first review; submit duplicate; submit for unpaid completed booking. | First succeeds; duplicate rejected; unpaid completed booking still eligible. | P0 | API / Data |
| REV-004 | SRS 8.7 PENDING | Review edit/delete/moderation unresolved | Review exists | Attempt to identify unapproved moderation/visibility behavior in contract/UI. | No edit/delete/moderation/visibility behavior is implemented or asserted; item remains PENDING. | P2 | Manual review |

### 5.7 Notifications

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| NOTIF-001 | FR-UX-005/006; BR-NOTIF-001/002 | Five confirmed notification events | Bookings in required states | Trigger Booking Submitted, Accepted, Rejected, Event Progress Updated, Payment Successful. | Notification created only for affected customer and only for these five events; each starts `Unread`. | P0 | API / Integration |
| NOTIF-002 | FR-UX-005/007; BR-NOTIF-003 | Customer views own Read and Unread | Customer A has both states | GET notifications with and without `readState` filter. | Only own notifications returned; both states viewable; pagination metadata present. | P0 | API / UI |
| NOTIF-003 | FR-UX-006/007; BR-NOTIF-003/004 | Mark own notification Read | Customer A owns Unread notification | PATCH notification to `Read`. | `readState` becomes `Read`, `readAt` set; no other state transitions defined. | P0 | API / E2E |
| NOTIF-004 | BR-NOTIF-004/005 | Cross-customer and out-of-scope channels | Customer B notification exists | Customer A attempts to read/update B's notification; search for email/SMS endpoints. | Cross-customer access denied; no email/SMS workflow in MVP. | P0 | Security / Manual |

### 5.8 Dashboards and Analytics

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| DASH-001 | FR-CUS-001; FR-ANL-001 | Customer dashboard | Customer A has mixed bookings/payments | Open dashboard and API response. | Counts and recent bookings scoped to A; total paid uses verified success only. | P1 | E2E / API |
| DASH-002 | FR-MGR-001; FR-ANL-001/002 | Manager dashboard | M1 and M2 have data | Open each manager dashboard. | Each sees own packages/bookings/events/revenue; no cross-manager leakage. | P1 | E2E / API |
| DASH-003 | FR-ADM-001; FR-ANL-001/002 | Admin platform dashboard | Admin A authenticated | Open admin dashboard. | Platform-wide counts and revenue shown; no unverified payments counted. | P1 | E2E / API |
| DASH-004 | FR-PAY-009; FR-ADM-009; BR-PAY-014 | Failed attempts and awaiting payment | Mixed attempts and completed unpaid booking | Inspect manager/admin dashboard and awaiting-payment views. | Failed attempts shown separately and excluded from revenue; completed unpaid booking remains Awaiting Payment; `Refunded` is display only. | P0 | API / Data |
| DASH-005 | NFR-PERF-002; FR-ANL-002 | Backend aggregation behavior | Dashboard endpoints instrumented/observable | Call dashboard endpoints; confirm client does not compute totals from full lists. | Aggregations occur in MongoDB backend; response contains derived metrics. | P1 | API / Data |

### 5.9 AI Assistant

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| AI-001 | FR-AI-001; API PENDING scope | Access scope unresolved | Guest, Customer, Manager, Admin accounts | Attempt AI chat calls according to each candidate scope; verify final scope against approved decision. | Until resolved, no scope is assumed. Test asserts the finally approved scope only; current status PENDING. | P1 | Auth/Authz / Manual |
| AI-002 | FR-AI-002/003 | Recommendations use actual packages | Seeded packages with known prices | Ask for recommendations with guest count/budget/event type. | Returned references correspond to real MongoDB packages and stored prices/menu data. | P0 | Integration / E2E |
| AI-003 | FR-AI-003/004; NFR-SEC-002 | No fabricated data or secret exposure | AI endpoint reachable | Ask for non-existent package/price; inspect response and client bundle. | No invented package, price, or availability; no Gemini key or prompt secret returned. | P0 | Security / E2E |
| AI-004 | FR-AI-004; NFR-REL-003 | Gemini failure handling | Test key invalid, stub failure, or quota error configured | Send chat request during upstream failure. | Safe `UPSTREAM_ERROR`/friendly UI fallback; no stack trace or provider detail exposed. | P1 | Integration / UI |

## 6. Authorization, Security, and Negative Test Cases

### 6.1 Authorization and Security

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| SEC-001 | FR-AUTH-006/007; NFR-SEC-001 | Unauthenticated protected requests | No JWT | Call customer, manager, and admin endpoints directly. | All return `401`; direct API access bypasses frontend guards. | P0 | Security / API |
| SEC-002 | FR-AUTH-008; Architecture 8 | Invalid or expired JWT | Customer A JWT available | Call protected endpoint with malformed, expired, and wrong-audience tokens. | All rejected with `401`; no identity context trusted. | P0 | Security |
| SEC-003 | FR-AUTH-008; NFR-SEC-001 | Signature failure and payload tampering | Valid JWT available | Modify payload role or signature; replay request. | JWKS verification fails; request rejected; role claim alone never authorizes. | P0 | Security |
| SEC-004 | FR-AUTH-007/009; NFR-SEC-001 | Wrong-role access | Authenticated Customer A | Call manager and admin endpoints. | `403` for role failure based on current MongoDB role. | P0 | Auth/Authz |
| SEC-005 | FR-AUTH-009; NFR-SEC-004; BR-NOTIF-004 | Cross-customer data access | Customer A and B data exist | A requests B's booking, attempt, notification, profile context, and review-related booking. | Access denied; ownership enforced server-side. Exact `403` vs `404` policy is PENDING. | P0 | Security |
| SEC-006 | FR-AUTH-009; BR-STAT-004; NFR-SEC-004 | Cross-manager package/booking access | M1 and M2 data exist | M1 updates/deletes M2 package; decides/progresses/views M2 booking. | All denied; `managerId` ownership enforced in service and query. | P0 | Security |
| SEC-007 | FR-AUTH-004; BR-AUTH-003/005; NFR-SEC-006 | Client role tampering in payloads | Customer A authenticated | Send role fields in booking, profile, manager-request, and role-change attempts. | No self-elevation; only Admin-controlled role action can change roles. | P0 | Security |
| SEC-008 | FR-DATA-003; BR-BOOK-004; BR-PAY-001/003 | Price, status, and paid-field tampering | Eligible and ineligible bookings | Send price/total/amount/status/bookingStatus/eventProgress/paid in client payloads. | Values ignored or rejected; backend recalculates/validates; no state bypass. | P0 | Security |
| SEC-009 | FR-PAY-006/007; BR-PAY-005 | Client payment success callback tampering | Pending payment attempt | Send forged success callback/redirect/body to client verification. | Backend Stripe verification required; attempt/booking not marked `Paid`. | P0 | Security |
| SEC-010 | NFR-SEC-002; FR-AI-004 | Secret exposure scan | Test environment with configured secrets | Inspect API responses, error bodies, logs, and client bundle. | No Stripe/Gemini/BetterAuth/MongoDB/JWT secrets or hashes exposed. | P0 | Security |
| SEC-011 | API rate-limiting section | Rate-limit behavior | Configured test limits | Exceed limits on auth-adjacent flow, AI chat, and payment initiation. | `429 RATE_LIMITED` with headers. Exact limits/windows are PENDING. | P1 | Security / API |
| SEC-012 | NFR-SEC-005; FR-DATA-001 | Injection and XSS-safe rendering | User-displayed fields available | Submit script-like strings in package description, review text, profile fields, notification context. | Input validated; output safely encoded; no script execution or query injection. | P1 | Security / UI |

### 6.2 Negative and Edge Cases

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| EDGE-001 | FR-DATA-001; API 400/404 conventions | Invalid IDs | Authenticated and public contexts | Use malformed and well-formed-but-missing IDs for package, booking, attempt, category, notification, user. | Safe `400`/`404`; no stack trace or unintended data access. | P1 | API |
| EDGE-002 | FR-DATA-001/002/003 | Missing required fields across key forms | Relevant roles authenticated | Submit empty/partial create and update payloads. | Field-level errors returned together; no partial record created. | P1 | API / UI |
| EDGE-003 | NFR-REL-001; API conventions | Concurrent booking requests and duplicate POSTs | Customer A; valid package | Send simultaneous booking creations and repeat an identical request. | No server error; duplicate-booking deduplication policy is PENDING if not otherwise confirmed; payment-specific duplicate success is covered by PAY-008/009. | P1 | Concurrency / API |
| EDGE-004 | FR-UX-001/002 | Empty data and loading states | Empty test database or filtered-to-zero results | Open package list, dashboards, booking list, notification list, payment history. | Empty states render; loading states appear; no client crash or misleading data. | P2 | UI Component / E2E |
| EDGE-005 | NFR-REL-003 | Upstream API failures | Stripe/Gemini/BetterAuth test failure injection | Trigger provider timeout/failure. | Meaningful error state; no secret/provider detail; failed payment attempt retained where applicable. | P1 | Integration / UI |
| EDGE-006 | NFR-REL-004; FR-AUTH-006 | Refresh-safe routing | Authenticated and Guest sessions | Refresh public pages and private dashboards; revisit after logout. | Authorized refresh succeeds; unauthenticated private route enters login/access flow; no broken route. | P1 | E2E |
| EDGE-007 | SRS Section 8 PENDING items | Pending decisions not assumed | Documentation and implementation review | Check quotation negotiation, confirmed-booking cancellation, refund initiation, visibility states, review moderation, testimonials, AI scope, exact identifier names. | No unapproved behavior implemented or asserted; each remains PENDING in docs/tests. | P1 | Manual review |
| EDGE-008 | NFR-RES-001/002/003 | Responsive/browser matrix PENDING | Mobile, tablet, desktop viewports | Exercise critical workflows at each viewport. | Core workflows usable; tables/cards adapt; exact browser matrix remains PENDING. | P1 | Responsive / Manual |

### 6.3 UI and Usability

| Test ID | Requirement / FR / BR | Scenario | Preconditions | Steps | Expected Result | Priority | Test Type |
|---|---|---|---|---|---|---|---|
| UI-001 | NFR-RES-001/002 | Public pages responsive | Guest | View home, packages, details, about, contact at three widths. | No blocking layout failure; navigation usable; package cards readable. | P1 | Responsive |
| UI-002 | NFR-RES-002; FR-UX-003 | Dashboards and tables responsive | Customer, Manager, Admin sessions | View dashboards and list tables at narrow widths. | Tables/cards adapt without loss of core function. | P1 | Responsive |
| UI-003 | FR-PUB-008; FR-AUTH-006 | Role-aware navigation | Guest, Customer, Manager, Admin | Inspect nav/menu actions for each state. | Guest sees login/register; authenticated users see profile/dashboard/logout; role dashboard destination correct. | P1 | UI / E2E |
| UI-004 | FR-UX-001..004; NFR-USA-002 | Loading, empty, error, toast states | API delay, empty set, simulated error | Trigger each state in a key workflow. | Meaningful feedback shown; errors recoverable; no technical stack trace. | P1 | UI Component |
| UI-005 | NFR-USA-001; Should Have story | Confirmation for destructive actions | Manager/Admin with delete action | Attempt package/category delete. | Confirmation prompt shown; cancel leaves record intact. This is a Should Have check, not an MVP blocker unless locally required. | P3 | UI / Manual |
| UI-006 | NFR-USA-004 | Basic accessibility | All key pages | Keyboard navigation, labels, focus visibility, contrast spot-check. | Basic practices observed. Full accessibility standard is not claimed. | P2 | Manual |

## 7. Traceability Matrix

| Requirement Area | FR / BR Coverage | Primary Test IDs | Status |
|---|---|---|---|
| Registration, login, Google auth, session, logout | FR-AUTH-001/002/003/005; BR-AUTH-001/002 | AUTH-001..005, SEC-001..003 | Planned |
| Role restriction and privileged role protection | FR-AUTH-004/007/008/009; BR-AUTH-003/004/005 | AUTH-007/008/009/010, SEC-003/004/007 | Planned |
| Public navigation, home, packages, categories | FR-PUB-001..006; FR-ADM-006 | PUB-001..006, UI-001 | Planned; visibility PENDING |
| Package and category management | FR-MGR-002..006/009; FR-ADM-005/006; BR-BOOK-001/002 | PKG-001..008 | Planned; visibility PENDING |
| Booking creation and immutable snapshot | FR-CUS-002/003; BR-BOOK-003/004/005; FR-DATA-002/003 | BOOK-001/002/003/012, PAY-003 | Planned |
| Booking lists, details, cancellation, decisions, progress | FR-CUS-004/005/006; FR-MGR-007/008/010/011; FR-ADM-007; BR-STAT-001..010 | BOOK-004..011, SEC-005/006 | Planned; detailed exception matrix PENDING |
| Payment eligibility, attempts, verification, retry, idempotency | FR-CUS-007/008; FR-PAY-001..010; BR-PAY-001..013 | PAY-001..013, SEC-008/009 | Planned; Stripe event shape PENDING |
| Payment monitoring and revenue | FR-MGR-012/014; FR-ADM-008/009; FR-ANL-001/002; BR-PAY-009/011/014 | PAY-012, DASH-002/003/004 | Planned; refund workflow PENDING |
| Reviews | FR-CUS-010; BR-REV-001..004 | REV-001..004 | Planned; moderation PENDING |
| Notifications | FR-UX-005..007; BR-NOTIF-001..005 | NOTIF-001..004 | Planned |
| Dashboards and backend aggregation | FR-CUS-001; FR-MGR-001; FR-ADM-001; FR-ANL-001/002; NFR-PERF-001/002 | DASH-001..005, PUB-003/004 | Planned |
| AI assistant | FR-AI-001..004; NFR-SEC-002; NFR-REL-003 | AI-001..004, SEC-010 | Planned; access scope PENDING |
| Security, ownership, tampering, secrets | NFR-SEC-001..006; FR-AUTH-007..009; FR-DATA-001/003 | SEC-001..012 | Planned; exact 403/404 policy PENDING |
| Reliability and history preservation | NFR-REL-001/002/003/004; BR-PAY-012 | PKG-004/005, PAY-008/009, BOOK-012, EDGE-005/006 | Planned |
| Responsive and usability | NFR-RES-001/002/003; NFR-USA-001..004 | UI-001..006, EDGE-008 | Planned; browser matrix PENDING |
| Documentation traceability | NFR-MAI-001/002 | EDGE-007 and document review checklist | Not a runtime test |

### 7.1 Untested or Pending Requirements

- **SRS 8.1:** Quotation terminology/artifact decision; no quotation or negotiation test is defined.
- **SRS 8.2:** Detailed transition matrix and confirmed-booking exception handling; only confirmed MVP transitions are tested.
- **SRS 8.3:** Manager-access form fields, documents, criteria, and timeline; AUTH-009/010 test only confirmed behavior.
- **SRS 8.5:** Booking-details route/presentation strategy; tests assert access/content, not a specific UI route decision.
- **SRS 8.6:** Refund initiation/authority; only `Refunded` display/monitoring is checked.
- **SRS 8.7:** Review edit/delete/moderation/visibility; current tests cover creation only.
- **SRS 8.9:** Currency formatting/localization and Stripe settlement/presentment support; BDT display currency is assumed, live eligibility is not.
- **SRS 8.10:** Exact internal/Stripe identifier field names and verification response shape.
- **SRS 8.11:** Package visibility/activation/booking-availability states and who changes them.
- **Better Auth:** Exact route names, token retrieval, JWKS config, and key-rotation behavior are version-dependent.
- **Stripe:** Exact initiation descriptor and webhook event types are PENDING.
- **Test operations:** Pagination defaults/maxima, rate-limit values, latency targets (NFR-PERF-003/004), precise browser matrix, and testimonials data source remain unresolved.
- **Live external services:** Live Stripe processing and live Gemini quota behavior are not MVP test gates; test/stub configurations are used instead.

## 8. Acceptance Criteria and Release Gates

### 8.1 Mandatory Release Gates

- All **P0** tests pass in the test environment.
- All **P1** tests pass or have an explicitly approved, documented deferral; SRS PENDING items are not converted into implicit approvals.
- No open P0/P1 defect in auth, RBAC/ownership, payment verification/idempotency, booking snapshot integrity, or data leakage.
- Registration/login/Google/session/logout and role governance are verified across all four actors.
- Critical E2E workflow (browse -> book -> accept -> progress -> complete -> pay -> review/notification) passes with Stripe Test Mode.
- Cross-customer and cross-manager access denials pass by direct API calls, not only UI checks.
- Forged client success, price/status tampering, role tampering, and secret-exposure checks pass.
- Duplicate webhook/verification events do not create duplicate successful payments.
- MongoDB test database is isolated; no production keys or credentials appear in code, responses, logs, or client bundles.
- Traceability table is reviewed; unresolved requirements are visibly PENDING.

### 8.2 Recommended but Non-Blocking Unless Promoted

- P2 tests: empty/loading/UI states, accessibility basics, selected manual reviews.
- P3 tests: destructive-action confirmation and other Should Have items.
- Live provider smoke checks after deployment eligibility is confirmed; these do not replace Test Mode verification.

### 8.3 Evidence to Retain

- Test case ID, environment/configuration identifier, date, executor, and result.
- Request/response evidence for API and webhook tests with secrets redacted.
- E2E run logs or screenshots for critical workflow and responsive checks.
- Seed-data version or reset reference used for each run.
- Explicit note of any skipped PENDING test and the decision that kept it out of scope.

### 8.4 Execution Status Statement

This document defines planned tests only. As of this draft, **no tests have been executed, no results are claimed, and no release approval is implied** by this plan.

## 9. Test Case Count Summary

| Module | Test IDs | Count |
|---|---|---:|
| Authentication and role governance | AUTH-001..AUTH-010 | 10 |
| Public discovery | PUB-001..PUB-006 | 6 |
| Package and category management | PKG-001..PKG-008 | 8 |
| Booking lifecycle | BOOK-001..BOOK-012 | 12 |
| Payments and revenue | PAY-001..PAY-013 | 13 |
| Reviews | REV-001..REV-004 | 4 |
| Notifications | NOTIF-001..NOTIF-004 | 4 |
| Dashboards and analytics | DASH-001..DASH-005 | 5 |
| AI assistant | AI-001..AI-004 | 4 |
| Authorization and security | SEC-001..SEC-012 | 12 |
| Negative and edge cases | EDGE-001..EDGE-008 | 8 |
| UI and usability | UI-001..UI-006 | 6 |
| **Total** |  | **92** |

Priority distribution is expressed per test row; mandatory release gates are defined in Section 8.1.
