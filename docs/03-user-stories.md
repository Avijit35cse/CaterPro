# 03 - User Stories Document (Outline and Coverage Plan)

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro - Catering Service Management Platform |
| Document Title | User Stories Document (Outline and Coverage Plan) |
| Version | 0.1 (Draft outline) |
| Status | Draft - Outline and coverage plan (detailed story scenarios to be authored after review) |
| Prepared For | CaterPro project stakeholders and delivery team |
| Source Basis | `docs/01-project-overview.md` and `docs/02-srs.md` (latest workspace versions) |

### 1.1 Document Purpose
This document defines the implementation-ready outline and coverage plan for CaterPro user stories. It translates approved project scope and SRS requirements into a structured story inventory that can be expanded into detailed user stories, acceptance criteria, and test cases.

This is an outline and coverage plan only. It does **not** contain full Given/When/Then scenarios for every story.

### 1.2 Scope
The outline covers user-facing and system-facing workflows required for the current CaterPro MVP, including:
- Public discovery and account access
- Role-based dashboards and authorization
- Booking request, review, event-progress, and completion workflows
- Post-completion Stripe payment workflows
- In-app notification workflows
- AI assistant workflows
- Cross-cutting validation, security, UX-state, and reporting behaviors

Out-of-scope MVP capabilities (advance/partial payment, price negotiation, per-booking price changes) are excluded except where explicitly stated as prevented behavior.

## 2. Source Verification Notes

- The latest workspace versions of `docs/01-project-overview.md` and `docs/02-srs.md` were reviewed as the source of truth.
- SRS Section 8, Item 5 was verified in the current workspace SRS: **"Booking/Quotation details page purpose and access (core business rules resolved)"** is marked resolved for purpose, required details, and role-based access. Route/presentation strategy remains an implementation/architecture decision (not an unresolved business requirement).
- No SRS discrepancy was found for Section 8, Item 5; no SRS changes were made.
- Terminology follows the SRS where possible (for example, booking request/booking details; payment attempt status vs. booking payment outcome/summary).
- Source reference labels `A Lxx` identify approved source requirement lines for traceability; they do not introduce user-facing product terminology.
- Source completion wording (A L38, L335, L344, L426, L427, L436) describes a booking as marked `Completed`. The authoritative model remains Event Progress = `Completed` with Booking Status = `Confirmed`; no `Completed` Booking Status value is introduced.
- Source package-state wording distinguishes Catering Manager-controlled availability status (A L306) from Admin-controlled visibility (A L386). Allowed values and exact effects remain PENDING.
- Quotation wording conflicts remain visible: A L434 prohibits quotation/negotiation/advance/partial payment, A L501 requires quotation-notification behavior, and A L601 lists optional PDF quotation. No quotation workflow or story is added.

## 3. User Roles and Actors

| Actor | Description |
|---|---|
| Guest (Unauthenticated Visitor) | A person who is not signed in and can use public website features only. |
| Customer | An authenticated registered user with the default Customer role. |
| Catering Manager | An authenticated user approved by an authorized Admin for manager access. |
| Admin | An authenticated platform administrator with platform-wide management permissions. |
| System (CaterPro Platform) | Backend/frontend platform behavior that enforces validation, authorization, calculations, status rules, verification, notifications, and auditability. |
| External Services (Stripe / AI Provider) | External dependencies used through system-controlled integrations; they are not primary product actors. |

## 4. User Story Format and Conventions

### 4.1 Story Statement Format
All user-facing stories use:
> **As a [role], I want [goal], so that [benefit].**

System-facing stories use:
> **As the CaterPro platform, I need to [behavior], so that [business/security/operational outcome].**

### 4.2 Story ID Conventions
| Prefix | Group |
|---|---|
| `US-GUEST-###` | Guest / public visitor |
| `US-AUTH-###` | Authentication and account access |
| `US-CUS-###` | Customer |
| `US-MGR-###` | Catering Manager |
| `US-ADM-###` | Admin |
| `US-PAY-###` | Payment and transaction workflows |
| `US-AI-###` | AI assistant |
| `US-SYS-###` | Cross-cutting system behavior |

### 4.3 Priority Scale
- **Must Have:** Required for MVP compliance, core business workflow, security, or mandatory confirmed behavior.
- **Should Have:** Important for usability/completeness but not a separate business-rule exception; still expected for a strong MVP.
- **Could Have:** Helpful enhancement only where already supported by confirmed scope and low risk; no optional out-of-scope features are introduced.

### 4.4 Acceptance Criteria Coverage Summary Convention
Each inventory item includes an **AC coverage summary** (coverage areas to be expanded later), not full test scenarios. Detailed acceptance criteria will be written during story elaboration using clear Given/When/Then or checklist-style criteria.

## 5. Epic / Module Organization

| Epic ID | Epic Name | Primary Actors | SRS Modules / Focus |
|---|---|---|---|
| EP-01 | Public Discovery & Marketing Pages | Guest | FR-PUB, FR-UX, NFR-RES/PERF/USA |
| EP-02 | Authentication, Sessions & Role Access | Guest, Customer, Manager, Admin, System | FR-AUTH, FR-CUS-011, FR-ADM-002/004, NFR-SEC/REL |
| EP-03 | Customer Booking & Profile | Customer, System | FR-CUS, FR-DATA, FR-UX |
| EP-04 | Manager Operations | Catering Manager, System | FR-MGR, FR-ANL, FR-DATA |
| EP-05 | Admin Governance & Oversight | Admin, System | FR-ADM, FR-ANL, FR-AUTH |
| EP-06 | Payments, Verification & Financial History | Customer, Manager, Admin, System | FR-PAY, FR-CUS-007/008, FR-MGR-012/014, FR-ADM-008/009, FR-DATA, NFR-SEC/REL |
| EP-07 | AI Catering Assistant | Customer, System | FR-AI, FR-UX, NFR-SEC/REL |
| EP-08 | Cross-Cutting Quality, Security & UX States | All actors, System | FR-UX, FR-DATA, FR-ANL, NFR-* |

## 6. Proposed User Story Inventory

### 6.1 A. Guest / Public Visitor (EP-01)

| ID | Actor | Title | User Story | Related SRS IDs | Priority | AC Coverage Summary | Dependencies / Pending Clarifications |
|---|---|---|---|---|---|---|---|
| US-GUEST-001 | Guest | View public navigation and footer | As a Guest, I want to use a clear public navigation and footer, so that I can access key pages and platform information easily. | FR-PUB-001, FR-PUB-008, NFR-RES-001, NFR-RES-002, NFR-USA-001 | Must Have | Brand/logo/name visible; required public links available; role-aware auth/dashboard actions shown by state; footer includes quick links/contact/social/copyright/newsletter UI section; responsive mobile/tablet/desktop behavior. | None. |
| US-GUEST-002 | Guest | Understand CaterPro value proposition | As a Guest, I want to view a home page that explains how CaterPro works, so that I can decide whether to explore packages or register. | FR-PUB-002, FR-UX-001, FR-UX-002, NFR-USA-001 | Must Have | Hero/content sections render meaningful content; CTAs for exploring services and catering partner entry point visible; dynamic sections handle loading/empty states; content aligns with fixed-price/no-negotiation workflow; testimonials render only when available and are not automatically derived from reviews. | None. |
| US-GUEST-003 | Guest | View featured packages | As a Guest, I want to see featured catering packages on the home page, so that I can quickly evaluate popular options. | FR-PUB-003, FR-UX-001, FR-UX-002, NFR-PERF-001 | Must Have | Featured package cards show required package summary fields; data is backend-sourced; loading/empty states shown; details action available. | Package `availabilityStatus`/`visibility` values and effects are pending (see Section 10, PC-04). |
| US-GUEST-004 | Guest | Browse all catering packages | As a Guest, I want to browse all listed catering packages, so that I can compare available offerings. | FR-PUB-004, FR-UX-001, FR-UX-002, NFR-PERF-001, NFR-RES-001 | Must Have | Package list/grid renders required fields; total listed packages shown; loading/empty states shown; responsive layout. | PC-04 (which packages are listable/publicly visible). |
| US-GUEST-005 | Guest | Search, filter, sort, and paginate packages | As a Guest, I want to search and refine package listings, so that I can find packages that match my needs. | FR-PUB-005, NFR-PERF-001, FR-UX-001, FR-UX-002 | Must Have | Search/filter/sort/pagination controls work through backend query behavior; active filters and total count visible; clear-filters action works; no frontend-only manipulation of authoritative results. | PC-04 (public listing/booking-availability eligibility). |
| US-GUEST-006 | Guest | View package details | As a Guest, I want to view complete package and menu details, so that I can understand what is included before booking. | FR-PUB-006, FR-UX-001, FR-UX-002, FR-UX-003 | Must Have | Details include package/menu/price-per-person/min guests/category/manager-business info as available; included menu items visible; invalid/missing package handled gracefully; authenticated CTA available for booking. | PC-04 (`availabilityStatus`/`visibility` detail and booking effects pending). |
| US-GUEST-007 | Guest | Access About and Contact information | As a Guest, I want to view About and Contact pages, so that I can trust the platform and know how to reach support. | FR-PUB-007, NFR-USA-001 | Must Have | About/mission/how-it-works/contact information visible; pages render professional static/semi-static content with usable contact information/presentation; no fabricated business claims required. | None. |
| US-GUEST-008 | Guest | Use registration and login entry points | As a Guest, I want clear registration and login entry points, so that I can start using role-specific features. | FR-PUB-001, FR-PUB-002, FR-PUB-008 | Must Have | Login/Register actions visible when unauthenticated; protected actions route users to authentication flow; post-login user sees dashboard/logout actions. | None. |
### 6.2 B. Authentication and Account Access (EP-02)

| ID | Actor | Title | User Story | Related SRS IDs | Priority | AC Coverage Summary | Dependencies / Pending Clarifications |
|---|---|---|---|---|---|---|---|
| US-AUTH-001 | Guest | Register as a customer | As a Guest, I want to register with my account details, so that I can access customer features. | FR-AUTH-001, FR-AUTH-004, FR-DATA-001, FR-UX-004 | Must Have | Required fields validated; unique email enforced; password rules enforced; account created with default Customer role; no Manager/Admin self-selection; success/error feedback shown. | None. |
| US-AUTH-002 | Guest/Customer | Log in with email and password | As a registered user, I want to log in with email and password, so that I can access my authorized dashboard and actions. | FR-AUTH-002, FR-UX-004, NFR-SEC-001 | Must Have | Valid credentials create authenticated session; invalid credentials show meaningful error; protected features become available according to role. | None. |
| US-AUTH-003 | Guest/Customer | Use Google authentication | As a user, I want to sign up or log in with Google, so that I can access CaterPro without a password-only flow. | FR-AUTH-003, FR-AUTH-004, NFR-SEC-001 | Must Have | Google auth flow succeeds/fails gracefully; newly created social accounts default to Customer; no privileged role self-assignment; existing approved role access still respected. | Social-account linking edge cases are implementation details; no business-rule ambiguity. |
| US-AUTH-004 | System | Enforce default Customer role and role-assignment restrictions | As the CaterPro platform, I need to enforce default Customer role and block self-assigned privileged roles, so that role integrity is preserved. | FR-AUTH-001, FR-AUTH-003, FR-AUTH-004, NFR-SEC-006 | Must Have | Registration/social signup cannot set Manager/Admin; backend rejects privileged role fields/self-role changes; approved Admin workflow remains the only privileged assignment path. | None. |
| US-AUTH-005 | Customer | Submit a Manager access request | As a Customer, I want to submit a request to become a Catering Manager, so that an Admin can review my eligibility. | FR-CUS-011, FR-AUTH-004, FR-ADM-002 | Must Have | Only authenticated Customer can submit request; submission recorded for Admin review; no Manager access granted on submission; duplicate/invalid request handling is defined later without inventing criteria. | PC-01 (request form fields/documents/criteria/processing timeline). |
| US-AUTH-006 | Admin | Review Manager access requests | As an Admin, I want to review Manager access requests and approve or reject them, so that only authorized users gain Manager access. | FR-ADM-002, FR-ADM-004, FR-AUTH-004 | Must Have | Admin can view requests and record approve/reject decision; approval grants Manager role only through authorized Admin action; rejection leaves user as Customer; unauthorized users cannot perform review. | PC-01 (approval criteria/documents/timeline). |
| US-AUTH-007 | Authenticated user | Maintain session and log out securely | As an authenticated user, I want my session to persist appropriately and to log out securely, so that I can use CaterPro safely across visits. | FR-AUTH-005, NFR-REL-004, NFR-SEC-001 | Must Have | Valid session restores after reload on permitted routes; logout clears active session; protected pages require re-authentication after logout/session expiry. | None. |
| US-AUTH-008 | Guest/Authenticated user | Be routed based on authentication and role | As a user, I want to be redirected appropriately when accessing protected pages, so that I only see areas I am allowed to use. | FR-AUTH-006, FR-PUB-008, FR-UX-003 | Must Have | Unauthenticated access to private routes triggers login/access flow; wrong-role access is blocked; authorized role lands on permitted dashboard/page; refresh on private route behaves safely. | None. |
| US-AUTH-009 | System | Protect APIs with JWT and RBAC | As the CaterPro platform, I need to verify identity and role permissions on protected APIs, so that unauthorized requests are rejected. | FR-AUTH-007, FR-AUTH-008, NFR-SEC-001, NFR-SEC-005 | Must Have | Missing/invalid/expired credentials rejected; role checks enforced for Admin/Manager/Customer actions; frontend route manipulation does not bypass backend protection. | None. |
| US-AUTH-010 | System | Enforce resource ownership | As the CaterPro platform, I need to enforce resource ownership for user-specific records, so that users cannot access or modify others' data. | FR-AUTH-009, NFR-SEC-004 | Must Have | Customer/Manager access limited to own resources except Admin-authorized platform-wide access; booking/package/profile/notification/payment history access checks enforced server-side. | None. |

### 6.3 C. Customer (EP-03)

| ID | Actor | Title | User Story | Related SRS IDs | Priority | AC Coverage Summary | Dependencies / Pending Clarifications |
|---|---|---|---|---|---|---|---|
| US-CUS-001 | Customer | View customer dashboard summary | As a Customer, I want to see my booking and payment summary, so that I can understand my current activity at a glance. | FR-CUS-001, FR-ANL-001, NFR-PERF-001 | Must Have | Dashboard shows total bookings, pending requests, confirmed bookings, completed events, total amount paid (verified-success based), and recent bookings with booking status/event progress/payment outcome shown separately. | PC-05 (BDT display formatting/settlement-presentment verification details pending; no currency conversion assumed). |
| US-CUS-002 | Customer | Select a package and start a booking request | As a Customer, I want to start a booking request from a selected package, so that I can request catering for my event. | FR-CUS-002, FR-PUB-006, FR-DATA-001, FR-DATA-002 | Must Have | Booking flow captures package and required event inputs, including a non-empty event type; package reference validated; form prevents missing/invalid input; fixed-price package model shown without negotiation options. | PC-04 (package booking-availability eligibility beyond reference validity); PC-09 (event-type values pending; no enum). |
| US-CUS-003 | System | Validate booking request inputs | As the CaterPro platform, I need to validate booking request inputs on frontend and backend, so that only valid booking requests are accepted. | FR-CUS-003, FR-DATA-001, FR-DATA-002, FR-UX-004 | Must Have | Required fields including non-empty event type, guest count, event date, and package reference validity enforced; no event-type enum enforced; meaningful validation errors returned; invalid requests are not stored as accepted bookings. | PC-04 (availability-rule details pending); PC-09 (event-type values pending). |
| US-CUS-004 | System | Create booking with immutable price snapshot | As the CaterPro platform, I need to calculate and store an immutable booking-time price snapshot, so that future package price changes do not affect existing bookings. | FR-CUS-002, FR-PAY-002, FR-DATA-003, NFR-SEC-005 | Must Have | Backend retrieves current package price at creation time; total computed as price-per-person x guest count; snapshot price, guest count, and total stored on booking; client-supplied totals ignored. | None. |
| US-CUS-005 | Customer | View my bookings and booking details | As a Customer, I want to view my bookings and booking details, so that I can track what I requested and what I owe. | FR-CUS-004, FR-AUTH-009, FR-UX-001, FR-UX-002 | Must Have | List shows required booking fields; details show package/menu/event/booking info including event type, immutable snapshot/total, booking status, event progress, and payment outcome/attempt history; only own bookings accessible. | PC-09 (event-type values pending; no enum). |
| US-CUS-006 | Customer | Cancel my own pending booking | As a Customer, I want to cancel my own pending booking request, so that I can withdraw a request I no longer need. | FR-CUS-005, FR-UX-004 | Must Have | Cancel action available only for own Pending booking; success sets Booking Status=Cancelled and Event Progress=Not Applicable; confirmed/non-pending bookings cannot be cancelled by customer in MVP. | None. |
| US-CUS-007 | Customer | Track booking and event progress | As a Customer, I want to track booking status and event progress separately, so that I understand both approval and service-delivery state. | FR-CUS-006, FR-UX-005, FR-UX-006 | Must Have | Booking status and event progress displayed as separate fields; confirmed/completed visibility follows SRS rules; progress updates become visible after manager actions. | None. |
| US-CUS-008 | Customer | View payment eligibility and payable amount | As a Customer, I want to see when my booking is payable and the exact payable amount, so that I can pay only when service is completed. | FR-CUS-007, FR-PAY-003, FR-PAY-010, NFR-SEC-005 | Must Have | Payment action shown only for eligible own booking (Confirmed + Completed + no verified successful payment); payable amount comes from immutable snapshot; no payment before completion. | PC-05 (BDT is the business display currency; formatting/settlement-presentment verification details pending). |
| US-CUS-009 | Customer | Pay full amount after event completion | As a Customer, I want to pay the full booking amount after completion, so that I can settle the confirmed delivered service. | FR-CUS-007, FR-PAY-001, FR-PAY-003, FR-PAY-006, FR-PAY-007 | Must Have | Payment initiation allowed only for eligible booking; full amount only; backend creates attempt and uses Stripe flow; paid outcome only after backend verification. | Stripe Test Mode/production eligibility constraints apply; PC-05 (BDT formatting/settlement-presentment verification pending); PC-06 (Stripe identifier/verification response details pending). |
| US-CUS-010 | Customer | Retry a failed payment | As a Customer, I want to retry payment after a failed attempt, so that I can complete payment without losing attempt history. | FR-PAY-004, FR-PAY-008, FR-PAY-009, FR-CUS-008, NFR-REL-001 | Must Have | Failed attempt remains visible; retry creates a new attempt when no verified successful payment exists; no duplicate-success processing; prior failure does not permanently block valid retry. | PC-05 (BDT display formatting details pending). |
| US-CUS-011 | Customer | View payment attempt history and booking payment outcome | As a Customer, I want to view my payment attempts and overall booking payment outcome, so that I can understand what happened for each attempt. | FR-CUS-008, FR-PAY-004, FR-PAY-009, FR-DATA-004 | Must Have | History shows attempts with amount, attempt status, internal transaction ID, Stripe transaction/payment identifier when available, timestamps, and booking context; booking-level payment outcome shown separately. | PC-05 (BDT display formatting details pending); PC-06 (exact Stripe identifier field names/shape pending). |
| US-CUS-012 | Customer | View and manage my in-app notifications | As a Customer, I want to view and manage my notification history, so that I can keep track of booking and payment updates. | FR-UX-005, FR-UX-006, FR-UX-007, FR-AUTH-009 | Must Have | Notification history stored and listable; new notifications start Unread; user can view Read/Unread and mark own notifications as Read; no access/update of others' notifications. | None. |
| US-CUS-013 | Customer | Manage my profile | As a Customer, I want to update my profile information, so that my account details stay accurate. | FR-CUS-009, FR-DATA-001, FR-AUTH-009 | Must Have | Customer can view/update permitted profile fields; validation and ownership enforced; unauthorized profile changes blocked. | None. |
| US-CUS-014 | Customer | Submit a review after event completion | As a Customer, I want to submit a review for my completed booking, so that I can share feedback about the delivered service. | FR-CUS-010, FR-DATA-001, FR-AUTH-009 | Must Have | Only own booking with Event Progress=Completed eligible; rating integer 1-5 required; written text optional; one review per booking; payment not required; backend enforces eligibility/validation/uniqueness; a review does not automatically become a public testimonial. | PC-02 (editing/deletion/moderation/visibility and testimonial publication rules pending). |
### 6.4 D. Catering Manager (EP-04)

| ID | Actor | Title | User Story | Related SRS IDs | Priority | AC Coverage Summary | Dependencies / Pending Clarifications |
|---|---|---|---|---|---|---|---|
| US-MGR-001 | Catering Manager | View manager dashboard summary | As a Catering Manager, I want to see operational and revenue metrics for my business, so that I can monitor performance and pending actions. | FR-MGR-001, FR-ANL-001, NFR-PERF-001 | Must Have | Dashboard shows total packages, total booking requests, confirmed bookings, completed events, Revenue Received (verified-success only), completed events awaiting payment, and relevant summaries; failed attempts not counted as revenue. | PC-05 (BDT display formatting/settlement-presentment verification details pending; no currency conversion assumed). |
| US-MGR-002 | Catering Manager | Create a catering package | As a Catering Manager, I want to create a fixed-price catering package, so that customers can discover and book my services. | FR-MGR-002, FR-MGR-003, FR-DATA-001, NFR-SEC-001 | Must Have | Required package fields validated; menu items captured in package create/edit flow; package stored under authenticated manager; manager-controlled `availabilityStatus` is separate from Admin-controlled `visibility`; no separate menu-management route implied. | PC-04 (availability/visibility values and listing/detail/booking effects pending). |
| US-MGR-003 | Catering Manager | Manage menu items within a package | As a Catering Manager, I want to add, edit, and remove menu items within a package, so that package contents stay accurate. | FR-MGR-003, FR-DATA-001 | Must Have | Multiple menu items supported; item fields validated; edits/removals persist inside package record; no orphan standalone menu workflow required. | None. |
| US-MGR-004 | Catering Manager | View and manage my own packages | As a Catering Manager, I want to view and maintain my own packages, so that I can keep my catalog up to date. | FR-MGR-004, FR-MGR-005, FR-AUTH-009 | Must Have | Only manager-owned packages listed/manageable; package detail/edit view available; manager-controlled `availabilityStatus` shown where supported and Admin-controlled `visibility` remains separate; ownership enforced on read/update actions. | PC-04 (availability/visibility values and behavior pending). |
| US-MGR-005 | Catering Manager | Update a package without affecting existing bookings | As a Catering Manager, I want to update package information for future use, so that my offerings stay current without changing existing customer totals. | FR-MGR-005, FR-PAY-002, FR-DATA-003 | Must Have | Valid updates saved; manager may update `availabilityStatus` only for own packages and may not change Admin-controlled `visibility` unless separately approved; future bookings use updated package data at booking creation time; existing bookings retain immutable snapshot/total. | PC-04 (availability/visibility values and behavior pending). |
| US-MGR-006 | Catering Manager | Delete packages safely | As a Catering Manager, I want package deletion to be handled safely, so that historical booking records remain consistent. | FR-MGR-006, FR-DATA-001, NFR-REL-002 | Must Have | Ownership enforced; deletion blocked or safely handled when linked bookings/history require preservation; confirmation dialog used for destructive action. | Safe-handling strategy is implementation detail; no business-policy invention. |
| US-MGR-007 | Catering Manager | Review booking requests for my packages | As a Catering Manager, I want to review booking requests for my packages, so that I can decide whether I can fulfill them. | FR-MGR-007, FR-MGR-009, FR-AUTH-009 | Must Have | Only own-package bookings visible; details include customer/event/package/menu/guest/event type/snapshot total; prices/totals are read-only; no negotiation/quotation workflow. | PC-09 (event-type values pending; no enum). |
| US-MGR-008 | Catering Manager | Accept or reject a pending booking request | As a Catering Manager, I want to accept or reject pending booking requests, so that I can control my confirmed workload. | FR-MGR-008, FR-UX-004, FR-UX-006 | Must Have | Action allowed only for own Pending booking; accept sets Booking Status=Confirmed and Event Progress=Not Started; reject sets Booking Status=Rejected and Event Progress=Not Applicable; decision recorded. | None. |
| US-MGR-009 | Catering Manager | View booking details for my packages | As a Catering Manager, I want to view booking details for bookings belonging to my packages, so that I can prepare and deliver the service accurately. | FR-MGR-007, FR-AUTH-009, SRS 8.5 (resolved) | Must Have | Detail view includes booking reference/date, customer and manager info, package/menu, event details, immutable snapshot/total, booking status, event progress, payment outcome/summary, and payment attempt history; access limited to own-package bookings. | Route/presentation strategy is an implementation/architecture decision (resolved as non-business in SRS 8.5). |
| US-MGR-010 | Catering Manager | Manage confirmed event progress | As a Catering Manager, I want to update event progress for confirmed bookings, so that customers and admins can see service delivery status. | FR-MGR-010, FR-CUS-006, FR-UX-006 | Must Have | Updates allowed only when Booking Status=Confirmed; allowed transitions Not Started -> Preparation -> In Progress -> Completed; no skip/reverse/exception transitions. | None. |
| US-MGR-011 | Catering Manager | Mark an in-progress event as completed | As a Catering Manager, I want to mark a delivered event as completed, so that the customer can pay after service completion. | FR-MGR-011, FR-CUS-007, FR-ADM-009 | Must Have | Completion action allowed only for own booking with Booking Status=Confirmed and Event Progress=In Progress; success sets Event Progress=Completed while Booking Status remains Confirmed; no literal Completed Booking Status value; no completion from Not Started/Preparation. | None. |
| US-MGR-012 | Catering Manager | View payment records and Revenue Received | As a Catering Manager, I want to view payment attempts and revenue summaries for my bookings, so that I can track receivables and verified income. | FR-MGR-012, FR-PAY-009, FR-DATA-004, FR-ANL-001 | Must Have | Shows attempt records (including failed) with required identifiers/statuses and payment method where available; Revenue Received counts backend-verified successful payments only; failed attempts and awaiting-payment bookings shown separately. | PC-05 (BDT display formatting details pending); PC-06 (Stripe identifier field names/shape pending); PC-11 (payment-method values pending). |
| US-MGR-013 | Catering Manager | View completed bookings awaiting payment | As a Catering Manager, I want to identify completed bookings that are still unpaid, so that I can follow up on post-service collections. | FR-MGR-012, FR-ADM-009, FR-ANL-002 | Must Have | Awaiting-payment list includes Confirmed + Completed bookings with no verified successful payment; failed attempts do not remove booking unless later success verified. | None. |
| US-MGR-014 | Catering Manager | Manage business and personal profile | As a Catering Manager, I want to update my business and personal profile information, so that customers and admins see accurate business details. | FR-MGR-013, FR-DATA-001, FR-AUTH-009 | Must Have | Permitted business/personal fields can be updated; validation and ownership enforced; unauthorized changes blocked. | None. |
| US-MGR-015 | System | Prevent manager-initiated payment or pricing manipulation | As the CaterPro platform, I need to prevent managers from changing prices or marking payments as paid, so that commercial and financial integrity is preserved. | FR-MGR-009, FR-MGR-014, FR-PAY-010, NFR-SEC-005 | Must Have | Manager cannot modify booking/package pricing for existing booking totals; cannot mark booking paid manually; backend rejects tampering attempts. | None. |

### 6.5 E. Admin (EP-05)

| ID | Actor | Title | User Story | Related SRS IDs | Priority | AC Coverage Summary | Dependencies / Pending Clarifications |
|---|---|---|---|---|---|---|---|
| US-ADM-001 | Admin | View platform dashboard summary | As an Admin, I want to view platform-wide statistics, so that I can monitor overall system health and activity. | FR-ADM-001, FR-ANL-001, FR-ANL-002, NFR-PERF-001 | Must Have | Dashboard shows totals for customers, catering managers, packages, bookings, completed events, total bookings for each Catering Manager, and Revenue Received (verified-success only); awaiting-payment and failed attempts not counted as revenue. | PC-05 (BDT display formatting/settlement-presentment verification details pending; no currency conversion assumed). |
| US-ADM-002 | Admin | Manage catering manager accounts | As an Admin, I want to view and manage catering manager accounts, so that I can control manager participation on the platform. | FR-ADM-002, FR-AUTH-004 | Must Have | Admin can list/search/view managers and perform authorized activate/deactivate actions; Manager access is granted only through Admin-controlled approval/action; no self-assignment bypass; exact session/dashboard/package/booking/display effects of deactivation are PENDING. | PC-01 (request/approval criteria, promotion/audit details, and deactivation effects pending). |
| US-ADM-003 | Admin | Manage customer accounts | As an Admin, I want to view and manage customer accounts, so that I can support platform operations and governance. | FR-ADM-003, FR-AUTH-009 | Must Have | Admin can view/search/paginate customers and view customer details including booking summary; access limited to authorized Admin. | None. |
| US-ADM-004 | Admin | Assign roles through authorized admin actions | As an Admin, I want to change user roles through authorized controls, so that privileged access is governed safely. | FR-ADM-004, FR-AUTH-004, NFR-SEC-006 | Must Have | Only authorized Admin can perform role changes; Manager role granted via Admin approval/action; Admin role assignment restricted to authorized Admin operations; self-service/bypass attempts rejected; exact promotion criteria and audit metadata are PENDING. | PC-01 (promotion criteria and audit details pending). |
| US-ADM-005 | Admin | Manage all catering packages | As an Admin, I want to view and manage all packages across the platform, so that I can maintain catalog quality and compliance. | FR-ADM-005, FR-MGR-006 | Must Have | Admin can search/filter/view package details including menu items; can update/remove inappropriate packages; Admin-controlled `visibility` is separate from Catering Manager-controlled `availabilityStatus`; historical booking integrity preserved. | PC-04 (visibility/availability values and behavior pending). |
| US-ADM-006 | Admin | Manage package visibility/moderation within confirmed scope | As an Admin, I want to manage package visibility, so that inappropriate or unavailable packages can be controlled. | FR-ADM-005 | Must Have | Admin management of package visibility/moderation is a confirmed responsibility. Admin controls `visibility`, which remains separate from Catering Manager-controlled `availabilityStatus`; Admin must not change `availabilityStatus` unless separately approved. Exact `visibility` values, transitions, and listing/detail/booking effects remain PENDING under PC-04 and must not be implemented as confirmed policy. | PC-04 (exact values, transitions, and listing/detail/booking effects pending). |
| US-ADM-007 | Admin | Manage catering categories | As an Admin, I want to create, update, and manage catering categories, so that packages stay consistently organized. | FR-ADM-006, FR-DATA-001 | Must Have | Category CRUD validates required fields; categories available for package classification; changes reflected in package discovery flows. | None. |
| US-ADM-008 | Admin | Manage all bookings platform-wide | As an Admin, I want to view and manage bookings across the platform, so that I can oversee operations and resolve issues. | FR-ADM-007, SRS 8.5 (resolved), FR-AUTH-009 | Must Have | Admin can search/filter/view all bookings; booking details include required fields/statuses/payment history and event type; Admin handling of reported booking issues and inappropriate/fraudulent activity is a required responsibility under approved policies, with no report workflow invented; admin actions preserve status/payment integrity. | Detailed exceptional status-change matrix remains pending (PC-03) except confirmed MVP rules; PC-10 (issue/fraud data model and workflow pending). |
| US-ADM-009 | Admin | Monitor transactions and payment attempts | As an Admin, I want to monitor all payment transactions, so that I can audit payment activity and revenue. | FR-ADM-008, FR-PAY-009, FR-DATA-004 | Must Have | Transaction list/detail shows customer, manager, amount, payment method where available, Payment Attempt Status, internal transaction ID, Stripe transaction/payment identifier when available; successful/pending/failed/refunded views supported for monitoring/display; failed attempts not counted as Revenue Received. Monitoring/display of `Refunded` status (where present) does not imply refund initiation/approval/processing workflow. | PC-05 (BDT display formatting details pending); PC-06 (Stripe identifier field names/shape pending); PC-07 (refund workflow/authority pending); PC-11 (payment-method values pending). |
| US-ADM-010 | Admin | Identify completed bookings awaiting payment | As an Admin, I want to identify completed bookings with no verified successful payment, so that outstanding post-service collections are visible. | FR-ADM-009, FR-ANL-002 | Must Have | Awaiting-payment view uses Confirmed + Completed and no verified successful payment; failed attempts do not clear awaiting-payment state unless later success is verified. | None. |
### 6.6 F. Payment and Transaction Workflows (EP-06)

| ID | Actor | Title | User Story | Related SRS IDs | Priority | AC Coverage Summary | Dependencies / Pending Clarifications |
|---|---|---|---|---|---|---|---|
| US-PAY-001 | System | Enforce post-completion full-payment eligibility | As the CaterPro platform, I need to allow payment only for eligible completed bookings, so that the pay-after-service rule is enforced. | FR-PAY-003, FR-CUS-007, NFR-SEC-005 | Must Have | Only Booking Status=Confirmed and Event Progress=Completed bookings are payable; no partial/advance payment; ineligible or already-paid bookings rejected. | PC-05 (BDT is the business display currency; formatting/settlement-presentment verification details pending). |
| US-PAY-002 | System | Create a payment attempt with internal transaction ID | As the CaterPro platform, I need to create a separate payment attempt record with a unique internal transaction ID, so that each attempt can be tracked and verified safely. | FR-PAY-001, FR-PAY-004, FR-PAY-005, FR-DATA-004 | Must Have | Each initiation creates a new attempt record with unique internal transaction ID; attempt starts in Pending (or equivalent initiation state); internal ID is sent to Stripe; Stripe identifier stored separately when provided. | PC-05 (BDT is the business display currency; formatting/settlement-presentment verification details pending); PC-06 (exact internal/Stripe field names and Stripe identifier shape pending). |
| US-PAY-003 | System | Calculate and protect immutable payable amount | As the CaterPro platform, I need to calculate and verify payable amounts from the booking snapshot, so that clients cannot tamper with pricing. | FR-PAY-002, FR-PAY-010, FR-CUS-002, NFR-SEC-005 | Must Have | Booking total uses stored snapshot (price-per-person at booking time x guest count); payment initiation/verification uses snapshot total; client-supplied amount/price is ignored/rejected. | PC-05 (BDT is the business display currency; formatting/settlement-presentment verification details pending). |
| US-PAY-004 | System | Verify Stripe payments server-side before marking paid | As the CaterPro platform, I need to verify Stripe payment outcomes server-side, so that only legitimate payments become paid. | FR-PAY-006, FR-PAY-007, NFR-SEC-003, NFR-REL-001 | Must Have | Backend verifies using Stripe-supported server-side mechanisms; verification correlates to correct internal attempt; amount/booking match required; redirect/callback alone never marks paid. | PC-05 (BDT is the business display currency; settlement/presentment support verification pending); PC-06 (verification response shape/details pending; no Stripe API behavior invented). |
| US-PAY-005 | System | Record payment attempt outcomes consistently | As the CaterPro platform, I need to record attempt and booking payment outcomes consistently, so that financial state remains trustworthy. | FR-PAY-007, FR-PAY-009, FR-ANL-001 | Must Have | Paid recorded only after successful backend verification; Failed recorded only after backend determines failed/not valid; verified success makes booking overall payment outcome Paid; failed attempt does not permanently fail booking if retry is possible. `Refunded` payment-attempt status may be recorded/displayed only where supported by confirmed SRS rules; this does not imply a refund initiation/approval/processing workflow. | PC-07 (refund workflow/authority pending). |
| US-PAY-006 | System | Prevent duplicate or post-success payments | As the CaterPro platform, I need to prevent duplicate successful processing and post-success new attempts, so that customers are not double-charged. | FR-PAY-008, NFR-REL-001 | Must Have | Already-paid bookings cannot start new attempts; duplicate Stripe redirects/webhooks/verification responses are idempotent; one verified success does not create multiple successful records. | None. |
| US-PAY-007 | Customer | Receive clear payment success and failure feedback | As a Customer, I want clear feedback after payment attempts, so that I know whether payment succeeded, failed, or needs retry. | FR-UX-004, FR-UX-006, FR-PAY-007, FR-PAY-009 | Must Have | UI shows success/failure feedback; Payment Successful notification is created only for confirmed successful event; failed attempts remain visible in history and can be retried when eligible. | PC-05 (BDT display formatting details pending). |
| US-PAY-008 | Manager/Admin | View payment outcomes and revenue consistently | As a Manager or Admin, I want payment and revenue views to use consistent definitions, so that financial reporting is trustworthy. | FR-MGR-012, FR-ADM-008, FR-ADM-009, FR-ANL-001, FR-ANL-002 | Must Have | Revenue Received equals backend-verified successful payments only; failed attempts shown separately and not counted as revenue; completed bookings awaiting payment shown separately; payment method displayed where available. `Refunded` status, where present, is a monitored/displayed status only and does not imply refund initiation/approval/processing workflow. | PC-05 (BDT display formatting details pending); PC-07 (refund workflow/authority pending); PC-11 (payment-method values pending). |
| US-PAY-009 | System | Preserve transaction auditability | As the CaterPro platform, I need to retain payment attempt records and identifiers, so that support, reconciliation, and audits are possible. | FR-DATA-004, FR-PAY-004, FR-PAY-005 | Must Have | Attempt records remain queryable by authorized roles; internal transaction ID always stored; Stripe transaction/payment identifier stored separately when provided; status/timestamps/history retained; payment method displayed where available. `Refunded` status may be retained/displayed where supported by confirmed SRS rules, but refund initiation/approval/processing remains out of confirmed scope. | PC-05 (BDT display formatting details pending); PC-06 (field naming/format details pending); PC-07 (refund workflow/authority pending); PC-11 (payment-method values pending). |

### 6.7 G. AI Assistant (EP-07)

| ID | Actor | Title | User Story | Related SRS IDs | Priority | AC Coverage Summary | Dependencies / Pending Clarifications |
|---|---|---|---|---|---|---|---|
| US-AI-001 | Customer | Start an AI assistant conversation | As a Customer, I want to open CaterPro Assistant from the platform, so that I can ask for catering help in context. | FR-AI-001, NFR-RES-001, NFR-USA-002 | Must Have | Assistant entry point is visible in approved interface; chat UI loads on supported devices; unavailable service shows safe error state. | None. |
| US-AI-002 | Customer | Get package recommendations from actual platform data | As a Customer, I want recommendations based on my event needs, so that I can choose suitable real packages. | FR-AI-002, FR-AI-003, FR-PUB-004, FR-PUB-006 | Must Have | Assistant accepts event type/guest estimate/budget/preferences; recommendations reference actual available platform package data; no invented prices/availability/packages. | PC-04 may affect which packages are considered available; PC-09 keeps event-type values pending; recommendations must still use actual platform data. |
| US-AI-003 | Customer | Ask package, menu, booking, and payment FAQs | As a Customer, I want to ask questions about packages, menus, booking, and payment, so that I can understand how CaterPro works. | FR-AI-002, FR-AI-003 | Must Have | Responses explain packages/menu items/pricing context and booking/payment rules using platform facts; answers do not contradict confirmed SRS rules (e.g., pay after completion, no negotiation). | None. |
| US-AI-004 | System | Handle AI requests securely and gracefully | As the CaterPro platform, I need to process AI requests server-side with secure error handling, so that provider secrets are protected and failures do not break the UI. | FR-AI-004, NFR-SEC-002, NFR-REL-003, FR-UX-001, FR-UX-003 | Must Have | AI keys remain backend-only; loading indicator shown during requests; timeout/provider failures return user-friendly messages; no secret leakage. | AI provider availability/model choice remains an implementation dependency. |

### 6.8 H. Cross-cutting System Behavior (EP-08)

| ID | Actor | Title | User Story | Related SRS IDs | Priority | AC Coverage Summary | Dependencies / Pending Clarifications |
|---|---|---|---|---|---|---|---|
| US-SYS-001 | System | Validate inputs on frontend and backend | As the CaterPro platform, I need to validate critical inputs on frontend and backend, so that invalid or unsafe data is rejected consistently. | FR-DATA-001, FR-DATA-002, FR-DATA-003, NFR-SEC-004 | Must Have | Required fields, formats, dates, guest counts, and protected payment/pricing fields validated; meaningful errors returned; backend remains authoritative. | None. |
| US-SYS-002 | System | Enforce RBAC and ownership across UI and API | As the CaterPro platform, I need to enforce role and ownership rules consistently, so that users cannot access unauthorized data or actions. | FR-AUTH-006, FR-AUTH-007, FR-AUTH-008, FR-AUTH-009, NFR-SEC-001, NFR-SEC-004 | Must Have | All protected routes/APIs enforce authentication, role checks, and ownership checks; admin-only actions remain restricted. | None. |
| US-SYS-003 | User | See loading, empty, and error states | As a user, I want clear loading, empty, and error states, so that I understand what the system is doing. | FR-UX-001, FR-UX-002, FR-UX-003, NFR-PERF-001 | Must Have | Lists/forms/auth/payment/AI flows show loading feedback; empty datasets show helpful messages; not-found/unauthorized/API failures provide recoverable UI. | None. |
| US-SYS-004 | User | Receive immediate feedback for key actions | As a user, I want immediate success/failure feedback for important actions, so that I know whether my action completed. | FR-UX-004, NFR-USA-002 | Must Have | Toast/inline feedback appears for login/registration/booking/review/profile/payment/management actions; messages are clear and non-technical. | None. |
| US-SYS-005 | System | Generate and store in-app notifications for confirmed events | As the CaterPro platform, I need to create stored in-app notifications for confirmed lifecycle events, so that customers have a reliable notification history. | FR-UX-005, FR-UX-006, NFR-REL-003 | Must Have | Notifications created only for confirmed MVP events (Booking Submitted, Booking Accepted, Booking Rejected, Event Progress Updated, Payment Successful); each starts Unread; record includes type/message context/timestamp/read state/booking reference when applicable. | None. |
| US-SYS-006 | System | Protect sensitive data and secrets | As the CaterPro platform, I need to protect secrets and sensitive operational data, so that credentials and financial flows are not exposed. | NFR-SEC-002, NFR-SEC-003, NFR-SEC-004, NFR-SEC-005 | Must Have | Secrets kept in environment variables; AI/payment secrets not exposed to client; backend verifies protected operations; logs/responses avoid leaking secrets. | None. |
| US-SYS-007 | User | Use the platform on common device sizes | As a user, I want CaterPro to work on mobile, tablet, and desktop, so that I can complete tasks on my device. | NFR-RES-001, NFR-RES-002, NFR-RES-003, FR-PUB-001 | Must Have | Public pages and dashboards remain usable across breakpoints; key workflows (browse, book, review, pay, manage) have no blocking layout failures. | None. |
| US-SYS-008 | System | Provide role-based dashboard metrics and aggregations | As the CaterPro platform, I need to compute role-based metrics using backend aggregation, so that dashboards are accurate and scalable. | FR-ANL-001, FR-ANL-002, NFR-PERF-001 | Must Have | Metrics are role-scoped and backend-computed; platform-wide total bookings per Catering Manager are grouped by `managerId`; Revenue Received uses verified successful payments only; awaiting-payment and failed attempts handled separately. | None. |
| US-SYS-009 | User | Use confirmations for destructive/high-impact actions | As a user, I want confirmation before destructive or high-impact actions, so that I do not make accidental irreversible changes. | FR-UX-004, NFR-USA-003 | Should Have | Confirmation shown for actions such as package deletion and booking cancellation; cancel/confirm choices are clear; confirmed action proceeds with feedback. | Exact action list finalized during UI design. |
| US-SYS-010 | System | Preserve safe deployment and refresh behavior | As the CaterPro platform, I need refresh-safe routing and stable deployed behavior, so that users can reliably access permitted pages and flows. | NFR-REL-004, NFR-REL-003 | Must Have | Refresh on public/private routes does not break authorized access flow; critical flows have recoverable error handling; deployment behavior supports SRS reliability expectations. | Environment/deployment configuration is outside story scope; no deployment steps performed. |
## 7. Acceptance Criteria Format (for Story Elaboration)

Detailed stories will be elaborated from this outline using the following structure.

### 7.1 Required Fields per Detailed Story
- Story ID and title
- Epic/module
- Actor
- User story statement
- Priority (Must/Should/Could)
- Related SRS IDs (FR/NFR)
- Dependencies / pending clarifications
- Preconditions
- Acceptance criteria
- Data/permission notes (business-level only; no DB/API invention)
- UX-state notes (loading/empty/error/success)
- Testability note

### 7.2 Acceptance Criteria Style
Use either Gherkin-style scenarios or structured checklists:

**Gherkin style (preferred for workflows):**
- **Given** [precondition / role / state]
- **When** [action or event]
- **Then** [expected result]
- **And** [additional verifiable result]

**Checklist style (preferred for rules/constraints):**
- [ ] Rule/behavior is enforced
- [ ] Unauthorized/invalid case is rejected with meaningful feedback
- [ ] Authorized/success case produces the expected visible outcome

### 7.3 Minimum Acceptance Criteria Coverage per Story
Each detailed story must cover, where applicable:
- Happy path
- Validation failures / invalid input
- Unauthorized or wrong-role access
- Ownership/resource-access restriction
- Empty/loading/error states
- Status-transition or business-rule constraints
- Audit/traceability impact (for payments, role changes, booking/payment state changes)

## 8. Business Rules and Constraints Relevant to Stories

The following confirmed constraints must be preserved in all detailed stories and acceptance criteria.

### 8.1 Roles and Access
- Only three registered roles: **Customer**, **Catering Manager**, **Admin**. Guest is unauthenticated.
- New accounts default to **Customer**.
- Users cannot self-assign Manager/Admin roles.
- Manager access requires Admin-controlled approval/action.
- Role changes and manager activation/deactivation are Admin-only; exact promotion, audit, session, and deactivation effects remain PENDING.
- RBAC and resource ownership must be enforced on frontend routes and backend APIs.

### 8.2 Booking and Pricing
- Fixed-price package model; no price negotiation.
- Every booking request requires a non-empty event type; no enum or controlled value set is enforced.
- Booking total = **booking-time price per person x guest count**.
- Booking-time price snapshot is immutable.
- Backend calculates and verifies all payment amounts.
- Package/menu changes for future offerings must not change existing booking snapshots/totals.

### 8.3 Booking Status and Event Progress
- **Booking Status** and **Event Progress** are separate.
- Booking Status values: `Pending`, `Confirmed`, `Rejected`, `Cancelled`.
- Event Progress values: `Not Applicable`, `Not Started`, `Preparation`, `In Progress`, `Completed`.
- Customer can cancel only their own **Pending** bookings.
- Confirmed-booking cancellation is not supported in MVP.
- Normal event progress: `Not Started -> Preparation -> In Progress -> Completed`.
- Full payment is available only after event completion (Confirmed booking + Event Progress Completed + no verified successful payment).
- Source wording that describes a booking as `Completed` means Event Progress = `Completed`; Booking Status remains `Confirmed`. No literal `Completed` Booking Status value is introduced.

### 8.4 Payments
- **Stripe** is the selected payment gateway; **Test Mode** is planned.
- Backend verification is mandatory; redirect/callback alone cannot confirm payment.
- Each payment attempt is a separate record with a unique internal transaction ID.
- Failed attempts remain in history and retry is allowed.
- Once payment is successfully verified, further payment attempts are prevented.
- Payment Attempt Status and Booking Payment Outcome/Summary are distinct concepts.
- Revenue Received = backend-verified successful payments only.
- Manager/Admin transaction views display payment method where available and include refunded-attempt views where applicable; exact method values and refund workflow remain PENDING.

### 8.5 Notifications and Reviews
- In-app notifications only for MVP.
- Confirmed notification events: Booking Submitted, Booking Accepted, Booking Rejected, Event Progress Updated, Payment Successful.
- New notifications start as **Unread**; customers can view Read/Unread and mark own notifications as Read.
- Reviews require the customer's own **Completed** booking; rating 1-5; written text optional; one review per booking; payment is not required.
- Testimonials are conditional; a review does not automatically become a public testimonial.

### 8.6 AI and Data Integrity
- AI recommendations must use actual platform data and must not invent prices or availability.
- AI provider secrets remain backend-only.
- BDT is the project business display currency.

### 8.7 Package State
- Package state is split into Catering Manager-controlled `availabilityStatus` and Admin-controlled `visibility`.
- Allowed values, transitions, and listing/detail/booking effects remain PENDING; no values or behavior are invented.

### 8.8 Admin Oversight
- Admin issue/fraud handling is a required responsibility under approved policies.
- Report fields, categories, status values, actor permissions, resolution rules, and any supporting data model or workflow remain PENDING; no report workflow story is added.

## 9. Requirement Traceability Approach

### 9.1 Traceability Method
- Every story includes related SRS FR/NFR IDs in the inventory.
- During detailed story elaboration, each acceptance criterion will reference the specific FR/NFR clause it verifies.
- A story-to-test mapping will be added in the test plan using the same story IDs.
- System-facing stories (`US-SYS-*`, `US-PAY-*` system stories) cover backend/security behaviors that may not have a direct UI click but are mandatory.

### 9.2 Coverage Matrix (Story Group to SRS / Source Feature Area / Status)

| Story Group | Proposed Story IDs | Relevant SRS IDs | Source Feature Area | Coverage Status |
|---|---|---|---|---|
| A. Guest / Public Visitor | US-GUEST-001..008 | FR-PUB-001..008; FR-UX-001..003; NFR-RES-001..003; NFR-PERF-001; NFR-USA-001 | Navbar/footer/home, featured packages, all packages, search/filter/sort/pagination, package details, About/Contact, login/register entry points | Covered (package `availabilityStatus`/`visibility` values and effects pending: PC-04). |
| B. Authentication & Account Access | US-AUTH-001..010 | FR-AUTH-001..009; FR-CUS-011; FR-ADM-002; FR-ADM-004; FR-DATA-001; FR-UX-003..004; NFR-SEC-001/004/005/006; NFR-REL-004 | Registration/login/Google auth, default Customer role, manager approval flow, RBAC/JWT, session/logout, protected routes/APIs | Covered (manager request form/criteria pending: PC-01). |
| C. Customer | US-CUS-001..014 | FR-CUS-001..011; FR-AUTH-009; FR-DATA-001..003; FR-UX-001..007; FR-PAY-001..004/006..010; FR-ANL-001; NFR-SEC-004/005; NFR-PERF-001; NFR-REL-001 | Customer dashboard, browse/select packages, booking submission with event type/details/cancel/track, pay after completion, retry failed payment, payment history, notifications, profile, review | Covered (PC-02 review/moderation and testimonial publication; PC-04 package availability/visibility; PC-05 BDT formatting/settlement-presentment verification; PC-06 Stripe field details; PC-09 event-type values pending). |
| D. Catering Manager | US-MGR-001..015 | FR-MGR-001..014; FR-AUTH-009; FR-DATA-001/003; FR-UX-004/006; FR-ANL-001/002; FR-PAY-002/009/010; FR-ADM-009; NFR-SEC-001/005; NFR-REL-002; NFR-PERF-001 | Manager dashboard, package/menu CRUD with manager-controlled availability, booking review/accept/reject with event type, event progress/completion, payment/revenue visibility, profile, no manual paid/price override | Covered (PC-04 availability/visibility values and effects; PC-05 currency display details; PC-11 payment-method values pending; safe-delete strategy is implementation detail). |
| E. Admin | US-ADM-001..010 | FR-ADM-001..009; FR-AUTH-004/009; FR-ANL-001/002; FR-DATA-001/004; FR-PAY-009; NFR-SEC-004/006; NFR-PERF-001 | Admin dashboard with bookings per manager, manager/customer management, Admin-only role/account-state control, package moderation/Admin visibility, categories, all bookings, issue/fraud responsibility, transactions, awaiting payment | Covered (PC-01 approval/promotion/audit/deactivation details; PC-03 exceptional transitions; PC-04 visibility/availability values; PC-05 currency display details; PC-07 refund workflow/authority; PC-10 issue/fraud data/workflow pending). |
| F. Payment & Transaction Workflows | US-PAY-001..009 | FR-PAY-001..010; FR-CUS-007/008; FR-MGR-012/014; FR-ADM-008/009; FR-DATA-003/004; FR-UX-004/006; FR-ANL-001/002; NFR-SEC-002/003/005; NFR-REL-001 | Stripe pay-after-service, internal tx ID, server-side verification, success/failure/retry, duplicate prevention, attempt history, payment-method/refunded display, booking payment outcome, revenue reporting | Covered (PC-05 BDT formatting/settlement-presentment verification pending; PC-06/PC-07 technical field/verification/refund-workflow details; PC-11 payment-method values pending; no API behavior invented). |
| G. AI Assistant | US-AI-001..004 | FR-AI-001..004; FR-UX-001/003; NFR-SEC-002; NFR-REL-003; NFR-RES-001; NFR-USA-002 | CaterPro Assistant chat, data-grounded recommendations, FAQ/help, loading/error handling, secure backend AI calls | Covered (provider availability dependency; no data-rule ambiguity). |
| H. Cross-cutting System Behavior | US-SYS-001..010 | FR-UX-001..007; FR-DATA-001..004; FR-AUTH-006..009; FR-ANL-001..002; NFR-SEC-001..006; NFR-REL-001..005; NFR-RES-001..003; NFR-PERF-001..004; NFR-USA-001..004; NFR-MAI-001..002 | Validation, RBAC/ownership, loading/empty/error/toast/confirmation UX, notifications, security, responsiveness, metrics, deployment-safe behavior | Covered (NFRs include both story-mapped behaviors and cross-cutting constraints verified by architecture/design/test planning; see Section 9.3). |

### 9.3 SRS Requirement Coverage Map (FR/NFR)

All FR IDs are covered by one or more story IDs. NFRs are covered either directly by story IDs or as cross-cutting constraints verified through architecture/design review or test planning (explicitly labeled below).

| SRS Requirement | Coverage Type | Covered By / Verification Method |
|---|---|---|
| FR-PUB-001 | Direct (story IDs) | US-GUEST-001, US-GUEST-008 |
| FR-PUB-002 | Direct (story IDs) | US-GUEST-002 |
| FR-PUB-003 | Direct (story IDs) | US-GUEST-003 |
| FR-PUB-004 | Direct (story IDs) | US-GUEST-004, US-GUEST-005, US-AI-002 |
| FR-PUB-005 | Direct (story IDs) | US-GUEST-005 |
| FR-PUB-006 | Direct (story IDs) | US-GUEST-006, US-CUS-002, US-AI-002 |
| FR-PUB-007 | Direct (story IDs) | US-GUEST-007 |
| FR-PUB-008 | Direct (story IDs) | US-GUEST-001, US-GUEST-008, US-AUTH-008 |
| FR-AUTH-001 | Direct (story IDs) | US-AUTH-001, US-AUTH-004 |
| FR-AUTH-002 | Direct (story IDs) | US-AUTH-002 |
| FR-AUTH-003 | Direct (story IDs) | US-AUTH-003, US-AUTH-004 |
| FR-AUTH-004 | Direct (story IDs) | US-AUTH-001, US-AUTH-003, US-AUTH-004, US-AUTH-005, US-AUTH-006, US-ADM-002, US-ADM-004 |
| FR-AUTH-005 | Direct (story IDs) | US-AUTH-007 |
| FR-AUTH-006 | Direct (story IDs) | US-AUTH-008, US-SYS-002 |
| FR-AUTH-007 | Direct (story IDs) | US-AUTH-009, US-SYS-002 |
| FR-AUTH-008 | Direct (story IDs) | US-AUTH-009, US-SYS-002 |
| FR-AUTH-009 | Direct (story IDs) | US-AUTH-010, US-CUS-005, US-CUS-012, US-CUS-013, US-CUS-014, US-MGR-004, US-MGR-007, US-MGR-009, US-MGR-014, US-ADM-003, US-ADM-008, US-SYS-002 |
| FR-CUS-001 | Direct (story IDs) | US-CUS-001 |
| FR-CUS-002 | Direct (story IDs) | US-CUS-002, US-CUS-004, US-PAY-003 |
| FR-CUS-003 | Direct (story IDs) | US-CUS-002, US-CUS-003 |
| FR-CUS-004 | Direct (story IDs) | US-CUS-005 |
| FR-CUS-005 | Direct (story IDs) | US-CUS-006 |
| FR-CUS-006 | Direct (story IDs) | US-CUS-007, US-MGR-010 |
| FR-CUS-007 | Direct (story IDs) | US-CUS-008, US-CUS-009, US-MGR-011, US-PAY-001 |
| FR-CUS-008 | Direct (story IDs) | US-CUS-010, US-CUS-011 |
| FR-CUS-009 | Direct (story IDs) | US-CUS-013 |
| FR-CUS-010 | Direct (story IDs) | US-CUS-014 |
| FR-CUS-011 | Direct (story IDs) | US-AUTH-005 |
| FR-MGR-001 | Direct (story IDs) | US-MGR-001 |
| FR-MGR-002 | Direct (story IDs) | US-MGR-002 |
| FR-MGR-003 | Direct (story IDs) | US-MGR-002, US-MGR-003 |
| FR-MGR-004 | Direct (story IDs) | US-MGR-004 |
| FR-MGR-005 | Direct (story IDs) | US-MGR-004, US-MGR-005 |
| FR-MGR-006 | Direct (story IDs) | US-MGR-006, US-ADM-005 |
| FR-MGR-007 | Direct (story IDs) | US-MGR-007, US-MGR-009 |
| FR-MGR-008 | Direct (story IDs) | US-MGR-008 |
| FR-MGR-009 | Direct (story IDs) | US-MGR-007, US-MGR-015 |
| FR-MGR-010 | Direct (story IDs) | US-MGR-010 |
| FR-MGR-011 | Direct (story IDs) | US-MGR-011 |
| FR-MGR-012 | Direct (story IDs) | US-MGR-012, US-MGR-013, US-PAY-008 |
| FR-MGR-013 | Direct (story IDs) | US-MGR-014 |
| FR-MGR-014 | Direct (story IDs) | US-MGR-015 |
| FR-ADM-001 | Direct (story IDs) | US-ADM-001 |
| FR-ADM-002 | Direct (story IDs) | US-AUTH-006, US-ADM-002 |
| FR-ADM-003 | Direct (story IDs) | US-ADM-003 |
| FR-ADM-004 | Direct (story IDs) | US-AUTH-006, US-ADM-004 |
| FR-ADM-005 | Direct (story IDs) | US-ADM-005, US-ADM-006 |
| FR-ADM-006 | Direct (story IDs) | US-ADM-007 |
| FR-ADM-007 | Direct (story IDs) | US-ADM-008 |
| FR-ADM-008 | Direct (story IDs) | US-ADM-009, US-PAY-008 |
| FR-ADM-009 | Direct (story IDs) | US-ADM-010, US-MGR-011, US-MGR-013, US-PAY-008 |
| FR-PAY-001 | Direct (story IDs) | US-CUS-009, US-PAY-002 |
| FR-PAY-002 | Direct (story IDs) | US-CUS-004, US-MGR-005, US-PAY-003 |
| FR-PAY-003 | Direct (story IDs) | US-CUS-008, US-CUS-009, US-PAY-001 |
| FR-PAY-004 | Direct (story IDs) | US-CUS-010, US-CUS-011, US-PAY-002, US-PAY-009 |
| FR-PAY-005 | Direct (story IDs) | US-PAY-002, US-PAY-009 |
| FR-PAY-006 | Direct (story IDs) | US-CUS-009, US-PAY-004 |
| FR-PAY-007 | Direct (story IDs) | US-CUS-009, US-PAY-004, US-PAY-005, US-PAY-007 |
| FR-PAY-008 | Direct (story IDs) | US-CUS-010, US-PAY-006 |
| FR-PAY-009 | Direct (story IDs) | US-CUS-010, US-CUS-011, US-MGR-012, US-ADM-009, US-PAY-005, US-PAY-007, US-PAY-008, US-PAY-009 |
| FR-PAY-010 | Direct (story IDs) | US-CUS-008, US-MGR-015, US-PAY-003 |
| FR-AI-001 | Direct (story IDs) | US-AI-001 |
| FR-AI-002 | Direct (story IDs) | US-AI-002, US-AI-003 |
| FR-AI-003 | Direct (story IDs) | US-AI-002, US-AI-003 |
| FR-AI-004 | Direct (story IDs) | US-AI-004 |
| FR-UX-001 | Direct (story IDs) | US-GUEST-002, US-GUEST-003, US-GUEST-004, US-GUEST-005, US-GUEST-006, US-CUS-005, US-AI-004, US-SYS-003 |
| FR-UX-002 | Direct (story IDs) | US-GUEST-002, US-GUEST-003, US-GUEST-004, US-GUEST-005, US-GUEST-006, US-CUS-005, US-SYS-003 |
| FR-UX-003 | Direct (story IDs) | US-AUTH-008, US-GUEST-006, US-AI-004, US-SYS-003 |
| FR-UX-004 | Direct (story IDs) | US-AUTH-001, US-AUTH-002, US-CUS-003, US-CUS-006, US-MGR-008, US-PAY-007, US-SYS-004, US-SYS-009 |
| FR-UX-005 | Direct (story IDs) | US-CUS-007, US-CUS-012, US-SYS-005 |
| FR-UX-006 | Direct (story IDs) | US-CUS-007, US-CUS-012, US-MGR-008, US-MGR-010, US-PAY-007, US-SYS-005 |
| FR-UX-007 | Direct (story IDs) | US-CUS-012 |
| FR-ANL-001 | Direct (story IDs) | US-CUS-001, US-MGR-001, US-MGR-012, US-ADM-001, US-PAY-005, US-PAY-008, US-SYS-008 |
| FR-ANL-002 | Direct (story IDs) | US-ADM-001, US-ADM-010, US-MGR-013, US-PAY-008, US-SYS-008 |
| FR-DATA-001 | Direct (story IDs) | US-AUTH-001, US-CUS-002, US-CUS-003, US-CUS-013, US-CUS-014, US-MGR-002, US-MGR-003, US-MGR-006, US-MGR-014, US-ADM-007, US-SYS-001 |
| FR-DATA-002 | Direct (story IDs) | US-CUS-002, US-CUS-003, US-SYS-001 |
| FR-DATA-003 | Direct (story IDs) | US-CUS-004, US-MGR-005, US-PAY-003, US-SYS-001 |
| FR-DATA-004 | Direct (story IDs) | US-CUS-011, US-MGR-012, US-ADM-009, US-PAY-002, US-PAY-009 |
| NFR-SEC-001 | Direct (story IDs) | US-AUTH-002, US-AUTH-003, US-AUTH-007, US-AUTH-009, US-MGR-002, US-SYS-002, US-SYS-006 |
| NFR-SEC-002 | Direct (story IDs) | US-AI-004, US-PAY-004, US-SYS-006 |
| NFR-SEC-003 | Direct (story IDs) | US-PAY-004, US-SYS-006 |
| NFR-SEC-004 | Direct (story IDs) | US-AUTH-010, US-SYS-001, US-SYS-002, US-SYS-006 |
| NFR-SEC-005 | Direct (story IDs) | US-CUS-004, US-CUS-008, US-MGR-015, US-PAY-001, US-PAY-003, US-SYS-006 |
| NFR-SEC-006 | Direct (story IDs) | US-AUTH-004, US-ADM-004 |
| NFR-PERF-001 | Direct (story IDs) | US-GUEST-003, US-GUEST-004, US-GUEST-005, US-CUS-001, US-MGR-001, US-ADM-001, US-SYS-003, US-SYS-008 |
| NFR-PERF-002 | Cross-cutting (test planning) | Performance test planning/load measurement for package list/search/filter/sort/pagination and initial dashboard loads (supports US-GUEST-004, US-GUEST-005, US-CUS-001, US-MGR-001, US-ADM-001, US-SYS-003); no standalone story ID. |
| NFR-PERF-003 | Cross-cutting (test planning) | Performance test planning for dashboard aggregation endpoints on representative datasets (supports US-CUS-001, US-MGR-001, US-ADM-001, US-SYS-008); no standalone story ID. |
| NFR-PERF-004 | Cross-cutting (test planning) | AI interaction timing/UX verification in test planning (supports US-AI-001, US-AI-002, US-AI-003, US-AI-004); no standalone story ID. |
| NFR-REL-001 | Direct (story IDs) | US-CUS-010, US-PAY-004, US-PAY-006 |
| NFR-REL-002 | Direct (story IDs) | US-MGR-006 |
| NFR-REL-003 | Direct (story IDs) | US-AI-004, US-SYS-005, US-SYS-010 |
| NFR-REL-004 | Direct (story IDs) | US-AUTH-007, US-SYS-010 |
| NFR-REL-005 | Cross-cutting (deployment/operations verification) | Deployment/merchant-eligibility verification gate for live Stripe processing (supports US-PAY-001, US-PAY-002, US-PAY-004 in Test Mode; no live-production enablement story in MVP). No standalone story ID. |
| NFR-RES-001 | Direct (story IDs) | US-GUEST-001, US-AI-001, US-SYS-007 |
| NFR-RES-002 | Direct (story IDs) | US-GUEST-001, US-GUEST-004, US-SYS-007 |
| NFR-RES-003 | Direct (story IDs) | US-SYS-007 |
| NFR-USA-001 | Direct (story IDs) | US-GUEST-001, US-GUEST-002, US-GUEST-007 |
| NFR-USA-002 | Direct (story IDs) | US-AI-001, US-SYS-004 |
| NFR-USA-003 | Direct (story IDs) | US-SYS-009 |
| NFR-USA-004 | Cross-cutting (design review) | UI design review/style-guide consistency check across all UI-facing stories (buttons/forms/cards/spacing/typography); no standalone story ID. |
| NFR-MAI-001 | Cross-cutting (architecture/code review) | Architecture/code review verification (modular frontend/backend separation of concerns) across implementation stories; no standalone story ID. |
| NFR-MAI-002 | Cross-cutting (architecture/code review) | Architecture/code review verification (consistent naming/conventions, lint/type checks as applicable) across implementation stories; no standalone story ID. |
## 10. Pending Clarification Dependencies

The following unresolved items must remain visible and must **not** be converted into confirmed story behavior.

| Pending ID | Source | Pending Clarification | Impacted Stories |
|---|---|---|---|
| PC-01 | SRS 8.3 | Detailed Manager-access request form fields, required documents, approval criteria, promotion criteria for Admin/Manager role changes, audit metadata, and session/dashboard/package/booking/display effects of manager deactivation. | US-AUTH-005, US-AUTH-006, US-ADM-002, US-ADM-004 |
| PC-02 | SRS 8.7 | Review editing, deletion, moderation, visibility-management, and public-testimonial publication rules; any additional review fields/UX beyond core rules. | US-CUS-014 |
| PC-03 | SRS 8.2 | Detailed booking lifecycle transition matrix beyond confirmed MVP rules and any future confirmed-booking exception handling (including cancellation/exception permissions). | US-ADM-008, US-CUS-006 (future exceptions only) |
| PC-04 | SRS 8.11 | Values, transitions, and listing/detail/booking effects for the split package state: Catering Manager-controlled `availabilityStatus` and Admin-controlled `visibility`. | US-GUEST-003, US-GUEST-004, US-GUEST-005, US-GUEST-006, US-CUS-002, US-CUS-003, US-MGR-002, US-MGR-004, US-ADM-005, US-ADM-006, US-AI-002 |
| PC-05 | SRS 8.9 | Currency formatting/localization rules and Stripe account settlement/presentment support verification for BDT use case. | US-PAY-001, US-PAY-008, US-CUS-001, US-MGR-001, US-ADM-001 (display/reporting details) |
| PC-06 | SRS 8.10 | Exact internal/Stripe transaction/payment identifier field names and any Stripe-specific identifier/verification response-shape details. | US-CUS-011, US-MGR-012, US-ADM-009, US-PAY-002, US-PAY-004, US-PAY-009 |
| PC-07 | SRS 8.6 | Refund workflow and authority (whether refunds are operationally supported in MVP and who/what triggers them). | US-ADM-009, US-PAY-005, US-PAY-009 (Refunded status exists; workflow not confirmed) |
| PC-08 | SRS 8.1 | Quotation contradiction: A L434 prohibits quotation/negotiation/advance/partial payment, A L501 requires quotation-notification behavior, and A L601 lists optional PDF quotation. Standard terminology and any quotation artifact remain pending. | Terminology only; no new quotation/negotiation stories or workflow added |
| PC-09 | SRS 8.12 | Whether a controlled event-type value set is ever approved; no enum is confirmed. | US-CUS-002, US-CUS-003, US-CUS-005, US-MGR-007, US-AI-002 |
| PC-10 | SRS 8.13 | Admin issue/fraud report fields, categories, status values, actor permissions, resolution rules, and any supporting data model or workflow. | US-ADM-008 (responsibility confirmed; workflow not invented) |
| PC-11 | SRS 8.6 | Exact stored/displayed payment-method values; method display is required where a value is available. | US-MGR-012, US-ADM-009, US-PAY-008, US-PAY-009 |

## 11. Story Prioritization (MoSCoW)

### 11.1 Must Have
- All stories except **US-SYS-009**, including **US-ADM-006** as a confirmed Admin responsibility.
- Includes all mandatory auth/RBAC/ownership, booking lifecycle, post-completion Stripe payment, verification, retry/idempotency, AI grounding, notification, package visibility moderation, and core dashboard behaviors.

### 11.2 Should Have
- **US-SYS-009** (Confirmations for destructive/high-impact actions) - strong UX/safety practice and consistent with SRS UI guidance.

### 11.3 Could Have
- None identified beyond confirmed MVP scope. Source-optional items (PDF quotation generation per A L601, email notifications per A L602, wishlist per A L603, event calendar per A L604) are excluded from MVP unless separately approved and are **not** included as MVP user stories.

### 11.4 Explicitly Excluded (Not MVP Stories)
- Advance/down payment, partial payment, installment workflows.
- Price negotiation, quotation-based price changes, per-booking package price changes.
- Email/SMS notification workflows.
- Confirmed-booking cancellation/rescheduling/penalty workflows.
- Refund initiation/approval workflow (status visibility only where already required).

## 12. Definition of Done (for Future Detailed Stories / Implementation)

A story in this document is considered **Done** only when all applicable items below are satisfied:

1. **Requirements traceability:** Story is mapped to SRS FR/NFR IDs and preserves confirmed business decisions.
2. **Acceptance criteria passed:** All approved acceptance criteria (including negative/unauthorized cases) pass.
3. **Role and ownership enforcement:** Frontend route behavior and backend API authorization/ownership checks are implemented and verified.
4. **Validation complete:** Required frontend and backend validations are in place with meaningful errors.
5. **State integrity preserved:** Booking status, event progress, payment attempt status, and booking payment outcome/summary remain conceptually separate and correct.
6. **Payment integrity (if applicable):** Amount uses immutable booking snapshot; backend verification required; no duplicate/post-success payment; failed attempts retained; retry works.
7. **Notification/review rules (if applicable):** Confirmed event triggers, unread/read behavior, ownership, and review eligibility/uniqueness enforced.
8. **AI safety (if applicable):** Responses use actual platform data, no invented prices/availability, secrets remain backend-only, graceful errors/loading handled.
9. **UX quality:** Loading, empty, error, and success feedback states are implemented; responsive behavior verified on mobile/tablet/desktop.
10. **Testing evidence:** Relevant unit/integration/API/UI tests (or documented manual test evidence where appropriate) are captured in the test plan.
11. **Documentation updated:** Relevant docs (SRS traceability, API, test cases, release notes/changelog if used) are updated consistently.
12. **No unresolved-policy assumption:** Any pending clarification affecting the story is resolved or the story is explicitly deferred; no speculative business rule implemented.

## 13. Coverage and Completeness Check

### 13.1 Proposed Story Counts
- **Total proposed user stories (unique story IDs):** 80
- **By actor/group (actual unique ID count):**
  - A. Guest / Public Visitor (`US-GUEST`): 8 (`US-GUEST-001`–`US-GUEST-008`)
  - B. Authentication & Account Access (`US-AUTH`): 10 (`US-AUTH-001`–`US-AUTH-010`)
  - C. Customer (`US-CUS`): 14 (`US-CUS-001`–`US-CUS-014`)
  - D. Catering Manager (`US-MGR`): 15 (`US-MGR-001`–`US-MGR-015`)
  - E. Admin (`US-ADM`): 10 (`US-ADM-001`–`US-ADM-010`)
  - F. Payment & Transaction (`US-PAY`): 9 (`US-PAY-001`–`US-PAY-009`)
  - G. AI Assistant (`US-AI`): 4 (`US-AI-001`–`US-AI-004`)
  - H. Cross-cutting System (`US-SYS`): 10 (`US-SYS-001`–`US-SYS-010`)
- **Group total check:** 8 + 10 + 14 + 15 + 10 + 9 + 4 + 10 = **80**.
- **Note:** Some stories are system-facing and intentionally cross-referenced across groups/modules for traceability (e.g., payment verification/idempotency, notifications, RBAC/ownership). Counts above are by unique story ID prefix.

### 13.2 SRS Traceability Coverage
- **Functional requirements mapped:** 78/78 (`FR-PUB-001`–`FR-PUB-008`, `FR-AUTH-001`–`FR-AUTH-009`, `FR-CUS-001`–`FR-CUS-011`, `FR-MGR-001`–`FR-MGR-014`, `FR-ADM-001`–`FR-ADM-009`, `FR-PAY-001`–`FR-PAY-010`, `FR-AI-001`–`FR-AI-004`, `FR-UX-001`–`FR-UX-007`, `FR-ANL-001`–`FR-ANL-002`, `FR-DATA-001`–`FR-DATA-004`).
- **Non-functional requirements mapped:** 24/24 (`NFR-SEC-001`–`NFR-SEC-006`, `NFR-PERF-001`–`NFR-PERF-004`, `NFR-REL-001`–`NFR-REL-005`, `NFR-RES-001`–`NFR-RES-003`, `NFR-USA-001`–`NFR-USA-004`, `NFR-MAI-001`–`NFR-MAI-002`).
- **Total SRS requirements mapped:** 102/102 (78 FR + 24 NFR).

### 13.3 Mandatory Requirements Without a Proposed Story
- **None identified.** All current SRS FR/NFR IDs are mapped in Section 9.3.
- **Clarification (NFR verification method):** NFRs are not all represented as standalone end-user UI stories. Section 9.3 distinguishes **direct story-ID coverage** from **cross-cutting verification**. In particular, `NFR-PERF-002`, `NFR-PERF-003`, `NFR-PERF-004`, `NFR-REL-005`, `NFR-USA-004`, `NFR-MAI-001`, and `NFR-MAI-002` are covered as cross-cutting constraints verified through performance test planning, deployment/operations verification (live Stripe eligibility gate), UI design review, or architecture/code review (no standalone story ID claimed).

### 13.4 Duplicate / Overlap Check
- No duplicate story IDs.
- Intentional overlaps are documented for traceability where one SRS requirement spans multiple actors (e.g., payment history/verification, awaiting-payment visibility, ownership enforcement).
- No story introduces out-of-scope MVP features.

### 13.5 System-Level / Non-UI Requirements Captured
- Backend-only or system-enforced behaviors are explicitly covered by `US-AUTH-004/009/010`, `US-CUS-003/004`, `US-MGR-015`, `US-PAY-001..006/009`, `US-AI-004`, and `US-SYS-001..010`.

### 13.6 Story Elaboration Readiness (Next Step)
Before writing full detailed stories, confirm/resolve PC-01, PC-02, PC-04, and PC-06 for affected stories; keep PC-03, PC-05, PC-07, PC-08, PC-09, PC-10, and PC-11 visible as pending constraints and do not convert them into implementation policy.
