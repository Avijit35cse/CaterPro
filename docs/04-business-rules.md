# 04 - Business Rules

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro - Catering Service Management Platform |
| Document Title | Business Rules |
| Version | 0.1 (Draft) |
| Status | Draft |
| Source Basis | `docs/01-project-overview.md`, `docs/02-srs.md`, `docs/03-user-stories.md` (workspace source-of-truth) |

## 2. Purpose and Scope

This document defines the confirmed, testable business rules for CaterPro. It translates approved SRS decisions into clear rule statements for design, implementation, testing, and review.

This document is limited to confirmed rules and explicitly identified pending clarifications. It does **not** introduce new business policies.

## 3. Rule Conventions

- **Rule ID format:** `BR-<DOMAIN>-###` (unique, sequential within domain).
- **Language:** Each rule uses **MUST/SHALL** language and is written as a single testable statement.
- **Rule types:**
  - **Business Rule:** Confirmed business behavior or policy decision.
  - **Technical Constraint:** Confirmed system-enforced constraint required to protect a business rule.
- **Traceability:** Each rule references relevant SRS sections and/or FR/NFR IDs.
- **Pending decisions:** Unresolved SRS Section 8 items are listed only in **Section 11 (Pending Clarifications — Not Confirmed Policies)** and MUST NOT be implemented as confirmed policy.

## 4. Booking and Pricing (BR-BOOK)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-BOOK-001 | Business Rule | The system SHALL offer catering packages using a fixed price-per-person model. | SRS 2.4, 2.5, 5.2; FR-MGR-002 |
| BR-BOOK-002 | Business Rule | The system MUST NOT support price negotiation, quotation-based price changes, or any per-booking package price change by a Customer or Catering Manager. | SRS 2.4, 2.5; FR-MGR-009 |
| BR-BOOK-003 | Technical Constraint | At booking creation, the backend SHALL capture and permanently store an immutable booking-time price snapshot containing the package price per person at booking time, guest count, and calculated total booking amount. | SRS 2.4, 5.2; FR-CUS-002, FR-PAY-002 |
| BR-BOOK-004 | Technical Constraint | The backend SHALL calculate booking total as `booking-time price per person × guest count` and MUST NOT trust client-supplied price or total values. | SRS 2.4; FR-CUS-002, FR-CUS-003, FR-PAY-002, FR-DATA-003 |
| BR-BOOK-005 | Business Rule | Changes to a package price after booking creation MUST NOT change the stored price snapshot or payable amount for existing bookings. | SRS 2.4; FR-MGR-005, FR-PAY-002, FR-PAY-010 |
| BR-BOOK-006 | Business Rule | The system SHALL require every booking request to include a non-empty event type. | A L318, A L461; SRS 2.4, 8.12; FR-CUS-002/003 |
| BR-BOOK-007 | Technical Constraint | The system MUST NOT enforce an event-type enum or controlled value set unless a value set is separately approved. | SRS 8.12; FR-CUS-002/003 |

### 4.1 Package State (BR-PKG)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-PKG-001 | Business Rule | A Catering Manager SHALL control `availabilityStatus` only for packages owned by that Manager. | A L306; SRS 2.4, 8.11; FR-MGR-002/004/005 |
| BR-PKG-002 | Business Rule | An Admin SHALL control `visibility` for packages across the platform. | A L386; SRS 2.4, 8.11; FR-ADM-005 |

Allowed values, transitions, and listing/detail/booking effects for both package-state fields remain PENDING (SRS 8.11); no value set is confirmed by these rules.

### 4.2 Admin Booking Oversight (BR-ADM)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-ADM-001 | Business Rule | The system SHALL support Admin responsibility for reviewing reported booking issues and managing inappropriate/fraudulent booking activity according to approved policies. | A L404, A L405; SRS FR-ADM-007 |

Report fields, categories, status values, actor permissions, resolution rules, and any supporting data model or workflow remain PENDING (SRS 8.13); no report workflow is confirmed by this rule.

### 4.3 Analytics and Reporting (BR-ANL)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-ANL-001 | Technical Constraint | The backend SHALL calculate total bookings for each Catering Manager across the platform by grouping booking records by `managerId`. | A L565; SRS FR-ANL-002, NFR-PERF-002 |

This reporting metric does not imply any payout, commission, or per-manager billing rule.

## 5. Booking Status and Event Progress (BR-STAT)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-STAT-001 | Business Rule | The system SHALL treat Booking Status and Event Progress as separate concepts stored and evaluated independently. | SRS 1.4, 2.4, 7.4; FR-CUS-004, FR-CUS-006 |
| BR-STAT-002 | Business Rule | Booking Status SHALL use only these values: `Pending`, `Confirmed`, `Rejected`, `Cancelled`. | SRS 2.4, 7.1 |
| BR-STAT-003 | Business Rule | Event Progress SHALL use only these values: `Not Applicable`, `Not Started`, `Preparation`, `In Progress`, `Completed`. | SRS 2.4, 7.2 |
| BR-STAT-004 | Business Rule | A Catering Manager SHALL be able to accept or reject only a Pending booking request that belongs to their own package. | SRS 7.4; FR-MGR-007, FR-MGR-008, FR-AUTH-009 |
| BR-STAT-005 | Business Rule | When a Manager accepts a Pending booking, the system SHALL set Booking Status to `Confirmed` and Event Progress to `Not Started`; when a Manager rejects a Pending booking, the system SHALL set Booking Status to `Rejected` and Event Progress to `Not Applicable`. | SRS 2.4, 7.4; FR-MGR-008 |
| BR-STAT-006 | Business Rule | A Customer SHALL be able to cancel only their own booking and only while Booking Status is `Pending`. | SRS 2.4; FR-CUS-005, FR-AUTH-009 |
| BR-STAT-007 | Business Rule | When a Customer cancels an eligible Pending booking, the system SHALL set Booking Status to `Cancelled` and Event Progress to `Not Applicable`. | SRS 2.4, 7.4; FR-CUS-005 |
| BR-STAT-008 | Business Rule | In MVP, a Customer MUST NOT cancel a booking after it is `Confirmed`, and the system MUST NOT provide a manager-initiated cancellation workflow for Confirmed bookings; no cancellation, refund, penalty, or rescheduling policy is confirmed for confirmed-booking exceptions. | SRS 2.4, 8.2; FR-CUS-005 |
| BR-STAT-009 | Business Rule | For a Confirmed booking, Event Progress SHALL follow the normal sequence `Not Started -> Preparation -> In Progress -> Completed`, and normal MVP completion SHALL be performed only from `In Progress` to `Completed`. | SRS 2.4, 7.4; FR-MGR-010, FR-MGR-011 |
| BR-STAT-010 | Technical Constraint | The system MUST NOT allow skipped, reverse, or exception Event Progress transitions in MVP. | SRS 2.4, 7.4; FR-MGR-010, FR-MGR-011 |
| BR-STAT-011 | Business Rule | When source wording describes a booking as marked `Completed`, the system SHALL record Event Progress as `Completed` while Booking Status remains `Confirmed`, and MUST NOT add `Completed` as a Booking Status value. | A L38, L335, L344, L426, L427, L436; SRS 2.4, 7.1, 7.2, 7.4, 7.5; FR-MGR-010/011, FR-PAY-003 |

## 6. Payment and Transactions (BR-PAY)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-PAY-001 | Business Rule | A Customer SHALL be allowed to initiate full payment only for their own booking when Booking Status is `Confirmed`, Event Progress is `Completed`, and no verified successful payment exists for that booking. | SRS 2.4, 7.4; FR-CUS-007, FR-PAY-003 |
| BR-PAY-002 | Business Rule | The system MUST NOT support advance/down payment or partial payment in MVP. | SRS 2.4, 2.5; FR-PAY-003 |
| BR-PAY-003 | Technical Constraint | The system SHALL record a Payment Attempt Status as `Paid` only after successful backend server-side verification of that payment attempt. | SRS 2.4, 7.3, 7.4; FR-PAY-006, FR-PAY-007; NFR-SEC-003 |
| BR-PAY-004 | Technical Constraint | The system SHALL record a Payment Attempt Status as `Failed` only after the backend determines the attempt failed or is not valid. | SRS 2.4, 7.3; FR-PAY-007 |
| BR-PAY-005 | Technical Constraint | A redirect, callback, or untrusted client-side response MUST NOT by itself mark a payment attempt or booking payment outcome as `Paid`. | SRS 2.4; FR-PAY-006, FR-PAY-007; NFR-SEC-003 |
| BR-PAY-006 | Technical Constraint | Every payment initiation SHALL create a separate payment attempt record with a unique backend-generated internal transaction ID. | SRS 1.4, 2.4; FR-PAY-001, FR-PAY-004, FR-PAY-005 |
| BR-PAY-007 | Technical Constraint | The internal transaction ID SHALL be the system source-of-truth identifier for a payment attempt and MUST be stored separately from any Stripe transaction/payment identifier provided by Stripe. | SRS 1.4, 2.4, 8.10; FR-PAY-005, FR-DATA-004 |
| BR-PAY-008 | Technical Constraint | The backend SHALL send the internal transaction ID to Stripe during payment initiation and SHALL correlate backend verification results to the correct internal payment attempt. | SRS 2.4, 8.10; FR-PAY-001, FR-PAY-005, FR-PAY-006 |
| BR-PAY-009 | Business Rule | Failed payment attempts SHALL remain in payment history and MUST NOT permanently mark the booking's overall payment outcome as failed when another attempt can be made. | SRS 2.4, 7.4; FR-PAY-004, FR-PAY-007, FR-PAY-009 |
| BR-PAY-010 | Business Rule | A Customer SHALL be allowed to retry payment after a failed attempt only when no verified successful payment exists for the booking. | SRS 2.4, 7.4; FR-PAY-008, FR-PAY-009 |
| BR-PAY-011 | Technical Constraint | Once any payment attempt is successfully verified by the backend, the system SHALL set the booking's overall payment outcome to `Paid` and MUST prevent further payment attempts for that booking. | SRS 2.4, 7.4; FR-PAY-007, FR-PAY-008, FR-PAY-009 |
| BR-PAY-012 | Technical Constraint | The system SHALL handle duplicate Stripe redirects/webhooks/event notifications/verification responses idempotently so the same internal payment attempt or booking is not processed as multiple successful payments. | SRS 2.4; FR-PAY-008; NFR-REL-001 |
| BR-PAY-013 | Technical Constraint | Managers MUST NOT manually mark bookings as paid; payment state changes SHALL occur only through backend-verified payment processing. | SRS 2.4; FR-MGR-014, FR-PAY-007 |
| BR-PAY-014 | Business Rule | The system SHALL support the `Refunded` Payment Attempt Status for tracking/display where applicable and SHALL include refunded-attempt views in Manager/Admin transaction monitoring, but no refund eligibility, initiation, approval, or processing workflow is confirmed by this rule. | A L410, A L439; SRS 1.4, 7.3, 8.6; FR-PAY-009, FR-ADM-008 |
| BR-PAY-015 | Business Rule | Manager and Admin transaction views SHALL display the payment method where a method value is available; exact stored/displayed method values remain PENDING. | A L340, A L409; SRS 2.4, 8.6; FR-MGR-012, FR-ADM-008 |

## 7. Authentication and Role Management (BR-AUTH)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-AUTH-001 | Business Rule | The system SHALL support only three registered roles: `Customer`, `Catering Manager`, and `Admin`; unauthenticated users are Guests, not registered roles. | SRS 2.2, 2.4 |
| BR-AUTH-002 | Business Rule | Every newly registered user account, including an account created through Google sign-up, SHALL default to the `Customer` role. | SRS 2.4, 8.4; FR-AUTH-001, FR-AUTH-003 |
| BR-AUTH-003 | Technical Constraint | The system MUST NOT allow any user to self-assign or self-modify `Manager` or `Admin` roles during registration, login, profile update, or any other self-service flow. | SRS 2.4; FR-AUTH-001, FR-AUTH-003, FR-AUTH-004; NFR-SEC-006 |
| BR-AUTH-004 | Business Rule | A Customer who wants Catering Manager access SHALL submit a Manager-access request and SHALL receive Manager access only after an authorized Admin approves that request. | SRS 2.4, 8.3; FR-CUS-011, FR-ADM-002, FR-ADM-004 |
| BR-AUTH-005 | Technical Constraint | Only an authorized Admin SHALL be able to approve a Manager-access request and change a user's role to `Manager`; rejected requests MUST leave the user as `Customer`. | SRS 2.4; FR-ADM-002, FR-ADM-004, FR-AUTH-004 |
| BR-AUTH-006 | Technical Constraint | Only an authorized Admin SHALL change user roles or activate/deactivate Catering Manager accounts; no self-service flow SHALL perform these actions. | A L369, A L375; SRS 2.4, 8.3; FR-ADM-002/004, NFR-SEC-006 |

Exact promotion criteria, audit metadata, session effects, and manager-deactivation effects remain PENDING (SRS 8.3); no specific effect is confirmed by this rule.

## 8. Reviews (BR-REV)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-REV-001 | Business Rule | A Customer SHALL be allowed to submit a review only for their own booking whose Event Progress is `Completed`. | SRS 8.7; FR-CUS-010, FR-AUTH-009 |
| BR-REV-002 | Technical Constraint | Each review submission SHALL include a rating that is an integer from 1 to 5 stars, and written review text MUST be optional. | SRS 8.7; FR-CUS-010, FR-DATA-001 |
| BR-REV-003 | Business Rule | The system SHALL allow only one review per booking, and successful payment MUST NOT be required before review submission. | SRS 8.7; FR-CUS-010 |
| BR-REV-004 | Technical Constraint | The backend SHALL enforce review ownership, completion eligibility, rating validation, and one-review-per-booking restrictions. | SRS 8.7; FR-CUS-010, FR-AUTH-009 |
| BR-REV-005 | Business Rule | Testimonials SHALL remain conditional ("if available"), and a review MUST NOT automatically become a public testimonial. | A L163; SRS FR-PUB-002, 8.7 |

Any testimonial source, approval, moderation, or publication rule remains PENDING (SRS 8.7); no testimonial collection or publication field is confirmed by this rule.

## 9. Notifications (BR-NOTIF)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-NOTIF-001 | Business Rule | The system SHALL provide in-app notifications only for these MVP events: `Booking Submitted`, `Booking Accepted`, `Booking Rejected`, `Event Progress Updated`, and `Payment Successful`. | SRS 2.6, 8.8; FR-UX-005, FR-UX-006 |
| BR-NOTIF-002 | Technical Constraint | Every newly created in-app notification SHALL be stored with an initial `Unread` status. | SRS 8.8; FR-UX-005, FR-UX-006 |
| BR-NOTIF-003 | Business Rule | A Customer SHALL be able to view both `Read` and `Unread` in-app notifications and SHALL be able to mark their own notifications as `Read`. | SRS 8.8; FR-UX-005, FR-UX-007 |
| BR-NOTIF-004 | Technical Constraint | The system MUST restrict notification access and update actions so that a Customer can access or modify only their own notifications. | SRS 8.8; FR-UX-007, FR-AUTH-009 |
| BR-NOTIF-005 | Business Rule | The MVP MUST NOT include email or SMS notification requirements. | SRS 2.6, 8.8 |

## 10. Currency and Platform Constraints (BR-PLAT)

| Rule ID | Type | Rule (Testable) | Source Traceability |
|---|---|---|---|
| BR-PLAT-001 | Business Rule | BDT SHALL be the CaterPro project business display currency. | SRS 1.4, 2.4, 8.9 |
| BR-PLAT-002 | Technical Constraint | The project MUST NOT assume Stripe account settlement or presentment support for the BDT use case without verification. | SRS 1.4, 8.9 |
| BR-PLAT-003 | Technical Constraint | Live Stripe payment processing MUST NOT be enabled unless production merchant-account eligibility is verified for a supported country; Bangladesh is currently not listed as a supported merchant country and MUST be treated as not verified for live Stripe processing. | SRS 2.3, 2.4, 8.9; NFR-REL-005 |
| BR-PLAT-004 | Technical Constraint | Stripe SHALL be the selected payment gateway for CaterPro, and Stripe Test Mode SHALL be the planned integration environment for development and testing. | SRS 2.4; FR-PAY-001 |

## 11. Pending Clarifications — Not Confirmed Policies

The following SRS Section 8 items remain unresolved or partially unresolved. They are documented for visibility only and MUST NOT be implemented as confirmed business policy.

| SRS ID | Status | Pending / Not-Confirmed Item | Notes (What Is / Is Not Confirmed) |
|---|---|---|---|
| 8.1 | Unresolved | Quotation terminology vs fixed-price no-negotiation model | Confirmed: fixed-price, no negotiation, no quotation/price-change workflow. A L434 prohibits quotation/negotiation/advance/partial payment; A L501 requires quotation-submitted notification; A L601 lists optional PDF quotation. Pending: standard terminology and whether any quotation artifact exists in MVP. No quotation collection, field, status, PDF artifact, or workflow is confirmed. |
| 8.2 | Partially resolved | Booking lifecycle transition rules (detailed) and confirmed-booking exception handling | Confirmed: MVP cancellation/transition rules in BR-STAT-006 to BR-STAT-011. Completion is Event Progress = `Completed` while Booking Status remains `Confirmed`; no `Completed` Booking Status value is confirmed. Pending: complete transition matrix and role permissions for exceptional status changes; no confirmed-booking exception cancellation/refund/penalty/rescheduling policy. |
| 8.3 | Partially resolved | Manager account/role/account-state flow details | Confirmed: default Customer role, Admin-controlled Manager approval/role change (BR-AUTH-002 to BR-AUTH-006), and Admin-only role changes/activation/deactivation. Pending: request form fields, required documents, promotion criteria for Admin/Manager role changes, audit metadata, and session/dashboard/package/booking/display effects of manager deactivation. |
| 8.5 | Core business rules resolved; implementation decision pending | Booking details route/presentation strategy | Confirmed (SRS 8.5): booking-details purpose, required details (including event type), and role-based access. Pending (implementation/architecture decision, not business rule): shared reusable page vs role-specific routes/redirect behavior. |
| 8.6 | Unresolved | Refund workflow and authority; payment-method values | Confirmed: `Refunded` status exists for tracking/display and refunded views where applicable (BR-PAY-014); payment method display is required where available (BR-PAY-015). Pending: exact payment-method values, whether refunds are operationally supported in MVP, and who/what triggers/approves/processes them. |
| 8.7 | Partially resolved | Review feature specification details; public testimonial publication | Confirmed: core review eligibility/rating/one-per-booking/payment-not-required rules (BR-REV-001 to BR-REV-004); testimonials conditional and reviews not automatically public testimonials (BR-REV-005). Pending: review editing, deletion, moderation, visibility-management rules, testimonial source/approval/moderation/publication, and any additional review fields/UX. |
| 8.9 | Partially resolved | Currency and localization standard details | Confirmed: BDT is project business display currency (BR-PLAT-001). Pending: currency formatting/localization rules and Stripe settlement/presentment support verification for the project's use case. |
| 8.10 | Partially resolved | Stripe/internal transaction identifier field naming and format details | Confirmed: internal transaction ID source-of-truth, separate Stripe transaction/payment identifier, server-side verification/correlation rules (BR-PAY-006 to BR-PAY-008). Pending: exact field names and Stripe-specific identifier/verification response-shape details. |
| 8.11 | Unresolved | Package availability status vs visibility rules | Confirmed: `availabilityStatus` is Catering Manager-controlled for own packages and `visibility` is Admin-controlled platform-wide (BR-PKG-001/002). Pending: allowed values, transitions, and effects on public listing, package-detail access, and booking eligibility; no value set or activation policy is confirmed here. |
| 8.12 | Unresolved | Booking event type allowed values | Confirmed: every booking request must include a non-empty event type (BR-BOOK-006). Pending: whether a controlled value set is ever approved; no enum is confirmed (BR-BOOK-007). |
| 8.13 | Unresolved | Admin issue/fraud data model and workflow | Confirmed: Admin issue/fraud handling responsibility (BR-ADM-001). Pending: report fields, categories, status values, actor permissions, resolution rules, and any supporting data model or workflow. |

## 12. Traceability Summary

- **Primary source of truth:** `docs/02-srs.md` (confirmed constraints and requirement IDs).
- **Supporting context:** `docs/01-project-overview.md` and `docs/03-user-stories.md`.
- **Source reference labels:** `A Lxx` labels identify approved source requirement lines for traceability; they do not introduce user-facing product terminology.
- **Legacy wording note:** A L434 prohibits quotation/negotiation/advance/partial payment systems. A L501 quotation-notification wording and A L601 optional PDF quotation wording MUST NOT override confirmed SRS decisions or create a quotation workflow.
- **Optional-feature note:** PDF quotation (A L601), email notifications (A L602), wishlist (A L603), and event calendar (A L604) are source-optional and excluded from MVP unless separately approved.
- **Coverage note:** This document covers the 15 confirmed audit decisions and related confirmed SRS constraints needed to make them testable, including the approved A-derived field and authority rules. Pending SRS Section 8 items are preserved as pending and are not converted into implementation rules.
