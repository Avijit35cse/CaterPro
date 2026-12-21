# 02 - Software Requirements Specification (SRS)

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro – Catering Service Management Platform |
| Document Title | Software Requirements Specification (SRS) |
| Version | 0.1 (First Draft) |
| Status | Draft |
| Prepared For | CaterPro project stakeholders and delivery team |
| Source Basis | Approved project requirements and confirmed planning decisions (see `01-project-overview.md`) |

### 1.1 Purpose
This SRS defines the functional and non-functional requirements for the CaterPro platform. It is intended to guide design, implementation, API specification, database design, testing, and deployment planning.

### 1.2 Documentation Policy
- Final project documentation, README, application UI, and deployed website must not refer to the project as an assignment.
- All mandatory requirements must be documented naturally in relevant project documents (SRS, business rules, architecture, API, testing, deployment, etc.).
- Confirmed business decisions must remain consistent across all project artifacts.
- Final deliverable documentation must remain self-contained and professional.

### 1.3 Scope
CaterPro is a role-based web platform that connects customers with catering businesses. The system supports package discovery, booking request submission, booking review and event progress tracking, post-service full payment, administrative management, and an AI assistant for package guidance based on actual platform data.

### 1.4 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|---|---|
| MVP | Minimum Viable Product (current approved delivery scope) |
| RBAC | Role-Based Access Control |
| FR | Functional Requirement |
| NFR | Non-Functional Requirement |
| UI | User Interface |
| API | Application Programming Interface |
| JWT | JSON Web Token |
| BDT | Bangladeshi Taka (project business display currency; Stripe account settlement/presentment support must be verified before deployment) |
| Booking Status | The operational decision/request lifecycle state of a booking (`Pending`, `Confirmed`, `Rejected`, `Cancelled`). It is conceptually separate from event progress and payment status. Completion is not a Booking Status value. |
| Event Progress | The service-delivery progress state for a booking (`Not Applicable`, `Not Started`, `Preparation`, `In Progress`, `Completed`). It is conceptually separate from booking status and payment status. |
| Event Type | A required non-empty descriptor of the event for a booking request. No controlled value set is defined in the approved requirements. |
| Package Availability Status | Catering Manager-controlled package state for that Manager's own packages. Allowed values and exact effects are PENDING. |
| Package Visibility | Admin-controlled package state across the platform. Allowed values and exact effects are PENDING. |
| Payment Attempt Status | The status of an individual payment attempt record (`Pending`, `Paid`, `Failed`, `Refunded`). Each attempt retains its own status and history. |
| Booking Payment Outcome/Summary | The overall payment outcome for a booking, derived from payment attempt records (for example, paid after a verified successful attempt, or awaiting payment/unpaid when no verified successful payment exists). A failed attempt does not by itself make the booking permanently failed if another attempt can be made. |
| Payment Status | Generic term used in UI/reporting contexts; where applicable, requirements distinguish **Payment Attempt Status** from **Booking Payment Outcome/Summary**. |
| Revenue Received | The total amount from backend-verified successful payments only. Failed payment attempts and completed bookings awaiting payment are not counted as Revenue Received. |
| Payment Attempt / Payment Transaction Record | A single stored payment attempt for a booking. Every attempt is stored as a separate payment record with its own unique internal transaction identifier. |
| Internal Transaction ID | The unique transaction identifier generated internally by the CaterPro backend for a single payment attempt. It is the platform's source-of-truth identifier for correlating payment records and verification results. |
| Stripe Transaction/Payment Identifier | The Stripe-provided transaction/payment identifier for a payment attempt/transaction, when provided by Stripe. It is stored separately from the internal transaction ID. |

### 1.5 Requirement Conventions
- Requirement IDs use the format `FR-<MODULE>-###` for functional requirements and `NFR-<CATEGORY>-###` for non-functional requirements.
- The words **shall** (mandatory), **should** (recommended), and **may** (optional/pending approval) are used intentionally.
- Items marked **Pending Clarification** are unresolved and must not be implemented as confirmed business policy without approval.

## 2. Overall Description

### 2.1 Product Perspective
CaterPro is a full-stack web application with:
- A responsive web frontend for public users and authenticated role-based dashboards.
- A backend API for business logic, validation, authorization, payment verification, and AI integration.
- A MongoDB data store for platform data.
- External integrations for authentication/social login, payment processing, and AI response generation.

### 2.2 User Classes and Roles (Confirmed)

| Role | Description | Access Level |
|---|---|---|
| Guest (Unauthenticated User) | Visitor who has not logged in | Public pages and public package discovery |
| Customer | Registered end user (default role) | Customer dashboard and own booking/payment/profile actions |
| Catering Manager | Authorized catering business/operator | Manager dashboard and own business/package/booking/event/payment-view actions |
| Admin | Platform administrator | Admin dashboard and platform-wide management actions |

### 2.3 Operating Assumptions and Dependencies
- **Assumption:** A single MongoDB database will be used for application data.
- **Assumption:** Frontend and backend may be deployed as separate deployable units.
- **Dependency:** Stripe payment service availability and Stripe-supported server-side verification/webhook or event-confirmation capabilities (as applicable to the selected Stripe integration flow) are required for end-to-end payment confirmation.
- **Dependency:** A Stripe account with Test Mode access is required for planned integration and testing; live payment processing requires verified merchant-account eligibility.
- **Dependency:** AI provider API availability is required for live AI assistant responses.
- **Dependency:** Email/social auth provider configuration is required for Google sign-in.

### 2.4 Constraints (Confirmed)
- Three roles only: Admin, Catering Manager, Customer.
- Every newly registered user receives the **Customer** role by default.
- Users cannot select or assign themselves the **Manager** or **Admin** role during registration.
- A Customer who wants to become a Catering Manager must go through an Admin-controlled approval process.
- Only an authorized Admin can approve a Manager-access request and change the user's role to **Manager**.
- Rejected Manager-access requests must not grant Manager access; the user remains a **Customer**.
- Backend authorization must prevent users from modifying their own roles or bypassing the Admin-controlled approval process.
- Admin role assignment remains restricted to authorized Admin operations.
- Only an authorized Admin may change user roles or activate/deactivate Catering Manager accounts; exact promotion criteria, audit metadata, session effects, and deactivation effects remain Pending Clarification.
- Each booking request must include a non-empty event type; no controlled set of event-type values is defined.
- Package state is split into Catering Manager-controlled availability status and Admin-controlled visibility; allowed values and exact listing/detail/booking effects remain Pending Clarification.
- Fixed-price package model (price per person).
- At booking creation time, the backend must capture and permanently store the package price per person (booking-time price snapshot), guest count, and calculated total booking amount.
- Total booking amount = package price per person (booking-time snapshot) × guest count.
- Backend must calculate and verify all payment amounts.
- Payment initiation and verification must use the immutable booking-time price snapshot; the system must never use the package's current price for existing booking payment processing.
- If a manager changes a package price later, existing bookings and their payable amounts must remain unchanged.
- No advance/down payment, no partial payment, and no price negotiation in MVP.
- Booking status and event progress are separate concepts and must be tracked separately.
- Booking Status values are: **Pending**, **Confirmed**, **Rejected**, **Cancelled**.
- Event Progress values are: **Not Applicable**, **Not Started**, **Preparation**, **In Progress**, **Completed**.
- Rejected and Cancelled bookings must have Event Progress = **Not Applicable**.
- A newly accepted booking starts with Booking Status = **Confirmed** and Event Progress = **Not Started**.
- Customer payment becomes available only after Event Progress = **Completed**.
- Customers may cancel only their own bookings while **Booking Status = Pending**.
- After a booking is **Confirmed**, customer-initiated cancellation is not supported in MVP.
- No manager-initiated cancellation workflow is defined for **Confirmed** bookings in MVP.
- No cancellation, refund, penalty, or rescheduling policies are defined for confirmed-booking exceptions in MVP unless explicitly specified.
- Stripe is the selected payment gateway for CaterPro.
- Stripe Test Mode is the planned integration environment for development and testing.
- BDT is the project business display currency, but Stripe account settlement/presentment support must not be assumed without verification.
- Live Stripe payment processing requires an eligible Stripe merchant account in a supported country; Bangladesh is currently not listed as a supported merchant country, and production eligibility must be verified before deployment.
- Every payment attempt must be stored as a separate payment record with its own unique internal transaction identifier generated internally by the CaterPro backend.
- The internal transaction ID must be sent to Stripe during payment initiation.
- Stripe's own transaction/payment identifier must be stored separately when it is provided.
- Internal and Stripe transaction/payment identifiers must remain separate fields with distinct purposes.
- Backend payment verification must validate the payment using Stripe's supported server-side verification mechanisms and correlate the result with the correct internal payment attempt.
- A callback or redirect alone must never mark a payment as successful.
- Each payment attempt retains its own Payment Attempt Status and history.
- A failed payment attempt must not permanently mark the booking's overall payment outcome as failed if another attempt can be made.
- Once any payment attempt is successfully verified by the backend, the booking's overall payment outcome becomes **Paid**.
- Failed payment attempts must remain in payment history, and customers may retry after a failed attempt.
- Once a booking has a verified successful payment, the system must prevent further payment attempts for that booking.
- Unique transaction ID enforcement, idempotency, retry history, and duplicate-payment protection must be preserved.
- Payment Attempt Status **Paid** can be recorded only after successful backend verification.
- Payment Attempt Status **Failed** can be recorded only after the backend determines the attempt has failed or is not valid.
- Untrusted redirects or callbacks must never change a payment attempt status or booking payment outcome to **Paid**.
- Managers must not manually mark bookings as paid.
- Manager and Admin transaction views shall display payment method where available and shall include successful, pending, failed, and refunded attempt views where applicable; exact method values and any refund workflow remain Pending Clarification.
- AI assistant must use actual platform data for recommendations and must not invent prices or availability.
- Frontend configuration keys and database credentials must be secured via environment variables.

### 2.5 Out of Scope (Confirmed for MVP)
- Advance/down-payment support.
- Partial payments.
- Price negotiation or quotation-based price changes.
- Any feature that allows per-booking package price changes by manager or customer.

### 2.6 Optional Items (Not MVP Commitments)
The following source-optional items may be considered later but are excluded from MVP unless separately approved:
- PDF quotation generation (A L601) - not an approved quotation workflow; see Section 8, item 1
- Email notifications (A L602)
- Wishlist (A L603)
- Event calendar for managers (A L604)

## 3. System Modules and Functional Requirements

### 3.1 Module: Public Website and Package Discovery (PUB)

#### FR-PUB-001 Public Navigation and Layout
- **Description:** The system shall provide a responsive public website layout with navbar and footer.
- **Inputs:** User visits public routes; device viewport size.
- **Expected Behavior:** The UI displays the CaterPro brand, required navigation links (Home, Catering Services, About Us, Contact), authentication actions based on login state, and footer content (quick links, contact/social info, copyright, newsletter UI section).
- **Outcome:** Users can navigate the public site on mobile, tablet, and desktop devices.

#### FR-PUB-002 Home Page Content
- **Description:** The system shall provide a home page with a hero section, featured packages, process explanation, categories, benefits, testimonials (if available), and a catering-partner CTA.
- **Inputs:** Page load; featured package data; optional testimonial data.
- **Expected Behavior:** The page renders required sections with meaningful content and CTAs (e.g., explore services, become a catering partner). Dynamic sections show loading/empty states as needed. Testimonials are conditional: they appear only when available, and a customer review does not automatically become a public testimonial.
- **Outcome:** Visitors understand the platform value proposition and can navigate to package discovery or onboarding entry points.

#### FR-PUB-003 Featured Packages Display
- **Description:** The system shall display featured catering packages on the home page using backend data.
- **Inputs:** Featured packages API request.
- **Expected Behavior:** Each card shows package image, name, short description, price per person, minimum guest requirement, catering category, and a details action.
- **Outcome:** Users can quickly review highlighted packages and open package details.

#### FR-PUB-004 All Catering Packages Listing
- **Description:** The system shall provide an all-packages page that lists catering packages in a responsive grid.
- **Inputs:** Page load; package list API request.
- **Expected Behavior:** The system displays package cards with image, name, short description, category, price per person, minimum guest requirement, and details action; total listed packages are shown. Package visibility is Admin-controlled and availability status is Catering Manager-controlled; allowed values and their listing/detail/booking effects remain pending clarification (see Section 8).
- **Outcome:** Users can browse listed packages.

#### FR-PUB-005 Package Search, Filter, Sort, and Pagination
- **Description:** The system shall support package search, filtering, sorting, and pagination using backend API queries.
- **Inputs:** Search term, category filter, price range, sort option, page number/page size (as implemented).
- **Expected Behavior:** The backend applies query parameters to retrieve matching results; frontend displays results, total count, and active filters; users can clear filters. The exact rule for which packages are publicly listable/bookable, including Admin-controlled visibility and Catering Manager-controlled availability status, is pending clarification and must not be assumed beyond approved rules.
- **Outcome:** Users can efficiently find relevant packages without relying on frontend-only filtering of preloaded data.

#### FR-PUB-006 Package Details Page
- **Description:** The system shall provide a package details page showing complete package and menu information.
- **Inputs:** Package ID route parameter; package details API request.
- **Expected Behavior:** The page displays package name, description, images, category, price per person, minimum guest requirement, included menu items (name, description, category, image if available), additional package info, catering manager/business info, and a booking action.
- **Outcome:** Users can understand package contents and pricing before submitting a booking request.

#### FR-PUB-007 Public Informational Pages
- **Description:** The system shall provide About Us and Contact Us pages.
- **Inputs:** User navigation to informational routes.
- **Expected Behavior:** Pages render professional static/semi-static content and usable contact information/presentation.
- **Outcome:** Users can learn about the platform and how to contact it.

#### FR-PUB-008 Access-Controlled Navigation Behavior
- **Description:** The system shall adapt navigation options based on authentication state and role.
- **Inputs:** Auth session state; user role.
- **Expected Behavior:** Guests see Login/Register actions; authenticated users see profile/menu actions, dashboard link, and logout; role-specific dashboard destination is available.
- **Outcome:** Users see only relevant navigation actions.

### 3.2 Module: Authentication, Session, and Access Control (AUTH)

#### FR-AUTH-001 User Registration (Customer)
- **Description:** The system shall allow users to register as customers using required account information.
- **Inputs:** Name, email, password, profile information (and any required supporting fields).
- **Expected Behavior:** The system validates required fields, enforces unique email, validates password rules, creates the account, and assigns the default **Customer** role. The registration flow shall not provide any option for the user to select or self-assign **Manager** or **Admin** roles.
- **Outcome:** A new customer account is created and the user receives a success or error response.

#### FR-AUTH-002 User Login (Email/Password)
- **Description:** The system shall allow registered users to log in with email and password.
- **Inputs:** Email, password.
- **Expected Behavior:** The system validates credentials and establishes an authenticated session on success; invalid credentials produce a meaningful error.
- **Outcome:** Authenticated users gain access to authorized features.

#### FR-AUTH-003 Google Social Authentication
- **Description:** The system shall support Google social sign-up/login.
- **Inputs:** Google OAuth flow response.
- **Expected Behavior:** The system authenticates the user through the configured provider and creates/links an account according to approved role-assignment rules. For newly created accounts, the system assigns the default **Customer** role and does not allow self-assignment of **Manager** or **Admin** roles.
- **Outcome:** Users can authenticate using Google without manual password login and without gaining privileged roles by default.

#### FR-AUTH-004 Role Assignment Restrictions
- **Description:** The system shall prevent users from self-assigning Admin or Catering Manager roles and shall prevent bypass of the Admin-controlled Manager approval process.
- **Inputs:** Registration request, profile update request, auth payload, role-change request, or Manager-access request/action.
- **Expected Behavior:** Role assignment/approval actions for privileged roles are restricted to authorized Admin workflows. The backend rejects any attempt by a user to modify their own role, to submit a privileged role value directly, or to bypass the Admin-controlled approval process for Manager access.
- **Outcome:** Role integrity is preserved and privileged access is granted only through authorized Admin actions.

#### FR-AUTH-005 Session Persistence and Logout
- **Description:** The system shall maintain authenticated sessions across page reloads and provide secure logout.
- **Inputs:** Page reload, logout action.
- **Expected Behavior:** Valid sessions are restored; logout invalidates/clears the active session as configured.
- **Outcome:** Users remain signed in during valid sessions and can exit securely.

#### FR-AUTH-006 Role-Based Route Protection (Frontend)
- **Description:** The system shall restrict access to private pages based on authentication and role.
- **Inputs:** Route request, auth state, role.
- **Expected Behavior:** Unauthenticated users are redirected to login or an access-denied flow as appropriate; unauthorized roles cannot access other role dashboards.
- **Outcome:** Users only access UI routes permitted for their role.

#### FR-AUTH-007 Role-Based API Protection (Backend)
- **Description:** The system shall protect backend APIs using authentication and authorization middleware.
- **Inputs:** API request with/without valid auth token/session.
- **Expected Behavior:** The backend verifies identity and role permissions before processing protected requests; unauthorized or forbidden requests are rejected.
- **Outcome:** Protected data and actions are inaccessible to unauthorized actors.

#### FR-AUTH-008 JWT Verification and RBAC Enforcement
- **Description:** The system shall implement JWT-based verification and role-based authorization checks for protected operations.
- **Inputs:** Protected API request token/session context.
- **Expected Behavior:** The backend verifies token validity using a secure BetterAuth-compatible method and enforces role checks (Admin, Catering Manager, Customer).
- **Outcome:** Protected endpoints reject invalid tokens and unauthorized roles.

#### FR-AUTH-009 Ownership/Resource-Access Enforcement
- **Description:** The system shall prevent users from accessing or modifying resources that do not belong to them unless they are authorized admins.
- **Inputs:** Resource ID (booking, package, profile, transaction, etc.) and authenticated user context.
- **Expected Behavior:** The backend checks resource ownership/role permissions before returning or mutating data.
- **Outcome:** Cross-user data leakage and unauthorized modifications are prevented.

### 3.3 Module: Customer Booking and Profile Management (CUS)

#### FR-CUS-001 Customer Dashboard Overview
- **Description:** The system shall provide a customer dashboard overview with booking and payment summary metrics.
- **Inputs:** Authenticated customer request.
- **Expected Behavior:** The system displays total bookings, pending requests, confirmed bookings, completed events (Event Progress = Completed), total amount paid (based on backend-verified successful payments), and recent booking summaries showing booking status, event progress, and booking payment outcome/summary separately.
- **Outcome:** Customers can quickly understand their booking activity.

#### FR-CUS-002 Booking Request Submission
- **Description:** The system shall allow authenticated customers to submit booking requests for fixed-price packages.
- **Inputs:** Package ID, event type, event date, event location, expected guest count, special requirements (and other required booking fields).
- **Expected Behavior:** The system validates inputs, including a non-empty event type with no enforced enum or controlled value set, confirms the selected package reference is valid, retrieves the package's current price per person from the database at booking creation time, calculates total amount on the backend (`price per person at booking time × guest count`), and permanently stores the booking-time price snapshot (package price per person at booking time), guest count, and calculated total booking amount with the booking record. The system then stores the booking request with initial **Booking Status = Pending** and **Event Progress = Not Applicable**. Any package visibility/availability eligibility rule beyond reference validity remains pending clarification unless explicitly approved.
- **Outcome:** A booking request is created with a backend-calculated, permanently stored booking-time price snapshot and total amount, and the booking enters the pending review state.

#### FR-CUS-003 Booking Request Validation
- **Description:** The system shall validate booking request inputs on frontend and backend.
- **Inputs:** Booking form submission payload.
- **Expected Behavior:** The system checks required fields, including a non-empty event type without an enforced enum, guest count validity, event date validity, and package reference validity; invalid submissions are rejected with meaningful messages. Package visibility/availability validation rules are not fully specified and remain pending clarification.
- **Outcome:** Only valid booking requests are accepted.

#### FR-CUS-004 Booking List and Details (Customer)
- **Description:** The system shall allow customers to view their booking list and booking details.
- **Inputs:** Authenticated customer request; optional booking ID.
- **Expected Behavior:** The list shows package name, event type, event date, guest count, total amount, booking payment outcome/summary, booking status, and event progress. Details show package/menu/event/payment/booking information, including the stored event type, booking-time price snapshot, calculated total booking amount used for payment, and payment attempt history with each attempt's own status.
- **Outcome:** Customers can track and review their own bookings with the immutable payable amount captured at booking creation.

#### FR-CUS-005 Booking Cancellation (Pending Requests)
- **Description:** The system shall allow customers to cancel only their own bookings while the booking is still pending.
- **Inputs:** Customer cancellation action for a pending booking.
- **Expected Behavior:** The system verifies that the authenticated customer owns the booking and confirms the booking is in **Booking Status = Pending**. On success, it updates the booking to **Booking Status = Cancelled** and sets **Event Progress = Not Applicable**. If the booking is not pending (including **Booking Status = Confirmed**), the system rejects the cancellation request. Customer-initiated cancellation after confirmation is not supported in MVP, and no manager-initiated cancellation workflow is defined for confirmed bookings in MVP. No cancellation, refund, penalty, or rescheduling policy is applied beyond this status update.
- **Outcome:** Pending requests can be withdrawn by the owning customer; confirmed bookings remain governed by the existing MVP workflow unless a future business decision is approved.

#### FR-CUS-006 Booking and Event Progress Tracking
- **Description:** The system shall allow customers to track booking and event progress for their bookings.
- **Inputs:** Customer booking detail request.
- **Expected Behavior:** The system displays current booking status and event progress as separate fields, along with relevant timestamps/history as available.
- **Outcome:** Customers can monitor service progress without ambiguity between booking decision state and event delivery progress.

#### FR-CUS-007 Post-Completion Payment Access
- **Description:** The system shall allow customers to initiate full payment only for eligible completed bookings.
- **Inputs:** Payment initiation request for a booking.
- **Expected Behavior:** The system verifies ownership, confirms **Booking Status = Confirmed** and **Event Progress = Completed**, confirms no verified successful payment already exists for the booking, and confirms the booking is unpaid/eligible before creating a payment session/request. The system creates a new internal payment attempt record with its own Payment Attempt Status, sends the backend-generated internal transaction ID to Stripe during initiation, and derives the payment amount from the booking's immutable stored total booking amount (booking-time price snapshot), not the package's current price. A prior failed attempt does not block a new attempt unless a verified successful payment already exists.
- **Outcome:** Customers can pay only when service delivery is completed and no verified successful payment exists, and the payable amount remains fixed to the booking-time snapshot.

#### FR-CUS-008 Customer Payment History
- **Description:** The system shall allow customers to view their payment history and transaction outcomes.
- **Inputs:** Authenticated customer request.
- **Expected Behavior:** The system displays payment attempt records (including failed attempts) with amount, Payment Attempt Status, internal transaction ID, Stripe transaction/payment identifier (when available), timestamps, and related booking context. The system also shows the booking's overall payment outcome/summary separately from individual attempt statuses.
- **Outcome:** Customers can review prior payment attempts, including failed attempts and retries, and completed payments.

#### FR-CUS-009 Customer Profile Management
- **Description:** The system shall allow customers to view and update their profile information.
- **Inputs:** Profile update form (name, profile image, contact information, basic account info as permitted).
- **Expected Behavior:** The system validates and saves allowed changes to the authenticated customer's profile.
- **Outcome:** Customer profile information remains accurate.

#### FR-CUS-010 Customer Review Submission (Post-Completion)
- **Description:** The system shall allow customers to submit a review for a completed catering service for their own booking.
- **Inputs:** Review submission for an eligible booking, including a rating (1-5 stars) and optional written review text.
- **Expected Behavior:** The system verifies that the authenticated customer owns the booking and that the booking's **Event Progress = Completed**. The system validates that the rating is an integer from 1 to 5, allows written review text to be omitted/empty, and enforces a maximum of one review per booking. Successful payment is not required before review submission. The backend enforces ownership, completion eligibility, rating validation, and one-review-per-booking restrictions. Review editing, deletion, moderation, and visibility-management rules remain pending unless explicitly defined.
- **Outcome:** Eligible customers can submit one rating-based review (with optional text) for a completed booking.

#### FR-CUS-011 Manager Access Request Submission
- **Description:** The system shall allow an authenticated Customer to submit a request to become a Catering Manager through an Admin-controlled approval process.
- **Inputs:** Authenticated customer request to apply/request Manager access (detailed form fields not specified).
- **Expected Behavior:** The system verifies the user is authenticated as a **Customer** and records the Manager-access request for Admin review. The system shall not grant Manager role access upon submission, shall not allow self-assignment of Manager/Admin roles, and shall not bypass the Admin-controlled approval process. If a request is rejected by an Admin (per existing Admin workflow), the user remains a **Customer**. Application form fields, required documents, approval criteria, and processing timelines are not specified and remain pending clarification.
- **Outcome:** A Customer can submit a Manager-access request for Admin review without receiving privileged access automatically.

### 3.4 Module: Catering Manager Operations (MGR)

#### FR-MGR-001 Manager Dashboard Overview
- **Description:** The system shall provide a catering manager dashboard overview with operational and revenue metrics.
- **Inputs:** Authenticated manager request.
- **Expected Behavior:** The system displays total packages, total booking requests, confirmed bookings (Booking Status = Confirmed), completed events (Event Progress = Completed), **Revenue Received** (total of backend-verified successful payments for the manager's bookings), completed events awaiting payment (completed bookings with no verified successful payment), and revenue/payment summary metrics. Failed payment attempts are not counted as Revenue Received.
- **Outcome:** Managers can monitor business performance and pending actions.

#### FR-MGR-002 Package Creation
- **Description:** The system shall allow managers to create catering packages with embedded menu items.
- **Inputs:** Package name, description, category, image, price per person, minimum guest count, included menu items, additional information, and `availabilityStatus` where supported (values PENDING).
- **Expected Behavior:** The system validates required fields and menu item structure, then stores the package under the authenticated manager. Availability status is Catering Manager-controlled; Admin-controlled visibility remains a separate field with values and effects pending clarification.
- **Outcome:** A new package is stored under the authenticated manager with package state fields separated by authority; no value set or public-listing behavior is assumed.

#### FR-MGR-003 Menu Item Management Within Package
- **Description:** The system shall allow managers to add, edit, and remove menu items within a package create/edit flow.
- **Inputs:** Menu item details (name, optional image, short description, food category) and package draft/update payload.
- **Expected Behavior:** The system persists menu items as part of the package record (no separate menu management route).
- **Outcome:** Package offerings include complete menu details.

#### FR-MGR-004 Package Listing and Detail Management (Manager)
- **Description:** The system shall allow managers to view and manage their own packages.
- **Inputs:** Authenticated manager request; package ID for detail/edit actions.
- **Expected Behavior:** The system lists only manager-owned packages, shows each package's Catering Manager-controlled `availabilityStatus` where supported, and supports viewing full package/menu details. Admin-controlled `visibility` is a separate field; exact values and effects remain pending clarification.
- **Outcome:** Managers can maintain their catalog.

#### FR-MGR-005 Package Update
- **Description:** The system shall allow managers to update their own package information.
- **Inputs:** Package update payload (pricing, images, menu items, descriptive fields, `availabilityStatus` where applicable; Admin-controlled `visibility` is not a manager-editable field).
- **Expected Behavior:** The system validates changes, enforces ownership, and saves updates to the package record. Managers may update `availabilityStatus` only for their own packages; they may not change Admin-controlled `visibility` unless separately approved. Package price changes apply only to future bookings; existing bookings retain their stored booking-time price snapshot and calculated total booking amount.
- **Outcome:** Package information remains current without changing payable amounts for existing bookings.

#### FR-MGR-006 Package Deletion Safeguards
- **Description:** The system shall allow managers to delete their own packages only when deletion does not compromise historical booking records.
- **Inputs:** Delete request for manager-owned package.
- **Expected Behavior:** The system enforces ownership and booking-history safeguards (e.g., block or safe-handle deletion when linked bookings exist, per approved design).
- **Outcome:** Historical booking/package references remain consistent.

#### FR-MGR-007 Booking Request Review (Manager)
- **Description:** The system shall allow managers to view and review booking requests for their packages.
- **Inputs:** Authenticated manager request; optional booking ID.
- **Expected Behavior:** The system displays customer/event/package/guest details, including the required event type, and the booking's stored total amount (based on the booking-time price snapshot). The system allows accept or reject actions for eligible pending requests.
- **Outcome:** Managers can make booking decisions based on availability and requirements while viewing the immutable booking-time payable amount.

#### FR-MGR-008 Accept or Reject Booking Request
- **Description:** The system shall allow managers to accept or reject pending booking requests.
- **Inputs:** Booking ID and decision action (accept/reject).
- **Expected Behavior:** The system verifies manager ownership/authority and confirms the booking is in **Booking Status = Pending**. On accept, the system sets **Booking Status = Confirmed** and **Event Progress = Not Started** (no payment required). On reject, the system sets **Booking Status = Rejected** and **Event Progress = Not Applicable**.
- **Outcome:** Booking requests are resolved with a recorded decision and consistent booking/event-progress states.

#### FR-MGR-009 No Price Negotiation or Manual Price Override
- **Description:** The system shall prevent managers from changing package price or booking total for an individual booking and shall not provide quotation/negotiation functions.
- **Inputs:** Booking review/update requests.
- **Expected Behavior:** Price/total fields are read-only in manager workflows; any attempt to modify pricing is rejected.
- **Outcome:** Fixed-price and no-negotiation policy is enforced.

#### FR-MGR-010 Confirmed Event Management and Progress Updates
- **Description:** The system shall allow managers to manage confirmed events and update event progress.
- **Inputs:** Authenticated manager request; booking/event ID; progress status update.
- **Expected Behavior:** The system shows confirmed bookings and allows event-progress updates only when **Booking Status = Confirmed**. Allowed event-progress transitions are **Not Started → Preparation → In Progress → Completed**. Normal MVP completion is performed from **In Progress** to **Completed**. The system shall not allow skipped, reverse, or exception transitions.
- **Outcome:** Event execution progress is tracked consistently and separately from booking status.

#### FR-MGR-011 Completion Handover for Payment
- **Description:** The system shall allow managers to mark a delivered booking as completed to enable customer payment.
- **Inputs:** Manager completion action for an eligible booking.
- **Expected Behavior:** The system validates ownership and confirms **Booking Status = Confirmed** and current **Event Progress = In Progress**. On success, it sets **Event Progress = Completed** (Booking Status remains **Confirmed**) and makes the booking eligible for post-completion payment. This is the authoritative interpretation of source wording that describes the booking as marked `Completed`; no `Completed` Booking Status value is introduced. The system shall not mark a booking as completed from **Not Started** or **Preparation**, and shall not apply skip, reverse, or exception transitions.
- **Outcome:** Customer payment becomes available only after service delivery is completed through the normal MVP progression.

#### FR-MGR-012 Manager Payment and Revenue Visibility
- **Description:** The system shall provide managers with payment and revenue overview for their bookings.
- **Inputs:** Authenticated manager request.
- **Expected Behavior:** The system displays payment attempt records (including failed attempts) with customer, amount, payment method where available, Payment Attempt Status, internal transaction ID, and Stripe transaction/payment identifier (when available); exact payment-method values remain pending clarification. The system displays **Revenue Received** (total of backend-verified successful payments only); failed payment attempts shown separately (not counted as Revenue Received); and completed bookings awaiting payment (completed bookings with no verified successful payment). The system also distinguishes individual attempt statuses from the booking's overall payment outcome/summary. Transaction details are viewable.
- **Outcome:** Managers can monitor receivables, retry outcomes, and completed-payment status.

#### FR-MGR-013 Manager Profile and Business Management
- **Description:** The system shall allow managers to view and update business and personal profile information.
- **Inputs:** Profile/business update payload (business name, description, contact number, address, business image, personal profile info).
- **Expected Behavior:** The system validates and saves permitted updates for the authenticated manager.
- **Outcome:** Manager/business profile information remains current.

#### FR-MGR-014 Manager-Initiated Payment Status Restriction
- **Description:** The system shall prevent managers from manually marking a booking as paid.
- **Inputs:** Manager booking/payment update request.
- **Expected Behavior:** Any manual payment-status update attempt is rejected; payment status changes occur only through backend-verified payment processing.
- **Outcome:** Payment integrity is protected.

### 3.5 Module: Admin Platform Management (ADM)

#### FR-ADM-001 Admin Dashboard Overview
- **Description:** The system shall provide an admin dashboard with platform-wide statistics.
- **Inputs:** Authenticated admin request.
- **Expected Behavior:** The system displays total registered customers, total catering managers, total packages, total bookings, total completed events (Event Progress = Completed), and **Revenue Received** (total of backend-verified successful payments across the platform). Completed bookings awaiting payment and failed payment attempts are tracked separately and are not counted as Revenue Received.
- **Outcome:** Admins can monitor platform health and activity.

#### FR-ADM-002 Catering Manager Management
- **Description:** The system shall allow admins to manage catering manager accounts and Manager-access requests through an Admin-controlled approval process.
- **Inputs:** Admin actions to view/search/list managers, view Manager-access requests, approve or reject a Manager-access request, view details, and activate/deactivate manager accounts.
- **Expected Behavior:** The system performs authorized manager-management actions and displays related packages/bookings for selected managers. Activation/deactivation of manager accounts is Admin-only; exact session, authorization, dashboard, package, booking, and display effects remain pending clarification. When a Customer requests Catering Manager access, only an authorized Admin may review the request. If approved, the system changes the user's role from **Customer** to **Manager**. If rejected, the system does not grant Manager access and the user remains a **Customer**. The detailed request form, required documents, and approval criteria remain pending where not specified.
- **Outcome:** Admins can control Manager access through an authorized approval process and review manager activity.

#### FR-ADM-003 Customer Management
- **Description:** The system shall allow admins to manage customer accounts.
- **Inputs:** Admin actions to view/search customers and view customer details.
- **Expected Behavior:** The system lists customers, supports search by name or email, and displays individual customer information.
- **Outcome:** Admins can locate and review customer accounts.

#### FR-ADM-004 Role Management for Users
- **Description:** The system shall allow admins to change user roles according to approved administrative rules.
- **Inputs:** Admin role-change request for a user.
- **Expected Behavior:** The system validates admin authorization before applying any role change. Manager role assignment is granted only through an authorized Admin approval/action (including approval of a Manager-access request). Admin role assignment remains restricted to authorized Admin operations. The backend rejects self-service role changes and any attempt to bypass the Admin-controlled approval process. Exact promotion criteria and audit metadata for role changes remain pending clarification.
- **Outcome:** Administrative role governance is supported with controlled Manager/Admin role assignment.

#### FR-ADM-005 Package Moderation and Management (Platform-Wide)
- **Description:** The system shall allow admins to view and manage all catering packages across the platform.
- **Inputs:** Admin search/filter requests; package ID; moderation/update action.
- **Expected Behavior:** The system supports viewing package details (including menu items), updating package information when necessary, removing inappropriate/misleading packages, and managing Admin-controlled package visibility. Catering Manager-controlled availability status is a separate field; exact values, transitions, and public-listing/detail effects remain pending clarification.
- **Outcome:** Platform package quality and compliance can be maintained.

#### FR-ADM-006 Catering Category Management
- **Description:** The system shall allow admins to perform CRUD operations on catering categories.
- **Inputs:** Category name, description, image/icon (and identifier for updates/deletes).
- **Expected Behavior:** The system validates and persists category changes and makes categories available for package classification.
- **Outcome:** Package taxonomy remains consistent and manageable.

#### FR-ADM-007 Platform-Wide Booking Management
- **Description:** The system shall allow admins to view and manage bookings across the platform.
- **Inputs:** Admin search/filter criteria (customer name, manager, event date, payment status, booking status, event progress) and booking ID.
- **Expected Behavior:** The system returns matching bookings and detailed booking records showing booking status and event progress separately. Admin review/handling of reported booking issues and inappropriate/fraudulent booking activity is a required responsibility under approved policies. Report fields, categories, status values, actor permissions, resolution rules, and any supporting data model or workflow are not defined and remain Pending Clarification; no behavior beyond approved policies is assumed.
- **Outcome:** Admins have platform-wide booking oversight.

#### FR-ADM-008 Transaction Monitoring
- **Description:** The system shall allow admins to view and monitor all payment transactions.
- **Inputs:** Admin transaction list/detail request; optional filters.
- **Expected Behavior:** The system displays customer, catering manager, amount, payment method where available (exact values pending), Payment Attempt Status, internal transaction ID, Stripe transaction/payment identifier (when available), and transaction details; supports views for successful, pending, failed, and refunded payment attempts. Refunded views are for monitoring/display only and do not imply a refund workflow. The system distinguishes Payment Attempt Status from the booking's overall payment outcome/summary and does not count failed attempts as Revenue Received.
- **Outcome:** Admins can audit payment activity and monitor revenue, including failed retry history.

#### FR-ADM-009 Awaiting-Payment Visibility
- **Description:** The system shall allow admins and managers to identify completed bookings with unpaid balances.
- **Inputs:** Dashboard/report/transaction request.
- **Expected Behavior:** The system identifies bookings that are **Booking Status = Confirmed** and **Event Progress = Completed** but do not have a verified successful payment (awaiting payment), based on booking records and payment attempt outcomes. Failed payment attempts do not remove a booking from this view unless a later attempt is successfully verified.
- **Outcome:** Outstanding post-service collections are visible.

### 3.6 Module: Payments and Transaction Processing (PAY)

#### FR-PAY-001 Stripe Payment Gateway Integration
- **Description:** The system shall integrate with **Stripe** as the selected payment gateway for online payments.
- **Inputs:** Payment initiation request for eligible booking; Stripe configuration (including Test Mode configuration for planned integration/testing).
- **Expected Behavior:** For each eligible initiation, the system creates a new payment attempt record, generates a unique internal transaction ID for that attempt, stores the attempt as **Pending** (or equivalent initiation state), and sends the internal transaction ID to Stripe during payment initiation along with Stripe-required parameters. The payment amount is the booking's immutable stored total booking amount. The system then redirects or presents the Stripe payment flow as supported by the selected Stripe integration approach.
- **Outcome:** Customers can complete online payment through Stripe for the correct booking-time payable amount, with each attempt traceable by an internal transaction ID.

#### FR-PAY-002 Backend-Calculated and Immutable Booking Amount Snapshot
- **Description:** The system shall calculate booking totals on the backend at booking creation time and store an immutable booking-time pricing snapshot.
- **Inputs:** Package ID/reference and guest count at booking creation time.
- **Expected Behavior:** The backend retrieves the current package price per person from stored package data at booking creation time, computes the total booking amount (`price per person at booking time × guest count`), and permanently stores the booking-time price per person, guest count, and calculated total booking amount on the booking record. Frontend-supplied prices/totals are not trusted.
- **Outcome:** Each booking retains an accurate, tamper-resistant payable amount snapshot that is independent of later package price changes.

#### FR-PAY-003 Full Payment After Completion Only
- **Description:** The system shall allow only full payment for an eligible booking and only after event delivery is completed.
- **Inputs:** Payment initiation request.
- **Expected Behavior:** The system rejects payment attempts unless **Booking Status = Confirmed** and **Event Progress = Completed**. It also rejects attempts when a verified successful payment already exists for the booking. Partial/advance payments are not supported. The payable amount is the booking's stored immutable total booking amount.
- **Outcome:** Payment timing and amount model complies with confirmed business rules.

#### FR-PAY-004 Payment Attempt Record Creation
- **Description:** The system shall store every payment attempt as a separate payment record.
- **Inputs:** Payment initiation and Stripe response/verification data.
- **Expected Behavior:** For each payment attempt, the system stores a separate record including booking reference, payer/customer reference, manager reference (if applicable), amount, method/provider (Stripe), Payment Attempt Status, timestamps, the backend-generated internal transaction ID (unique per attempt), and Stripe's own transaction/payment identifier as a separate field when provided. Each attempt retains its own status and history. A failed attempt is retained and does not permanently mark the booking's overall payment outcome as failed if another attempt can be made.
- **Outcome:** Payment attempt history is traceable and auditable, including failed and retried attempts.

#### FR-PAY-005 Internal and Stripe Transaction Identifier Handling
- **Description:** The system shall use a backend-generated internal transaction ID as the source-of-truth identifier for each payment attempt and shall store Stripe transaction/payment identifiers separately when provided.
- **Inputs:** Payment initiation event (new attempt); Stripe response/verification data.
- **Expected Behavior:** The backend generates a unique internal transaction ID for every payment attempt before or during initiation and sends that internal transaction ID to Stripe during payment initiation. If Stripe provides its own transaction/payment identifier, the system stores it in a separate Stripe transaction/payment identifier field. Internal and Stripe identifiers remain separate fields with distinct purposes and must not be merged into a single ambiguous identifier.
- **Outcome:** Each payment attempt can be uniquely correlated internally while preserving Stripe-issued references for reconciliation.

#### FR-PAY-006 Backend Payment Verification
- **Description:** The system shall verify payment outcomes on the backend before confirming payment success.
- **Inputs:** Stripe redirect return, webhook/event notification, or verification response (as supported by Stripe).
- **Expected Behavior:** The backend validates the payment using Stripe's supported server-side verification mechanisms and correlates the verified result with the correct internal payment attempt (using the internal transaction ID and any stored Stripe reference as applicable). The backend verifies authenticity and payment details, including booking reference and an exact amount match against the booking's immutable stored total booking amount (booking-time price snapshot). The system must not use the package's current price during payment verification. A callback or redirect alone must never mark a payment attempt or booking payment outcome as successful/paid.
- **Outcome:** Only server-side verified Stripe payments for the correct internal payment attempt and correct booking-time amount can become paid.

#### FR-PAY-007 Payment and Booking Payment-State Updates
- **Description:** The system shall update payment attempt status and related booking payment indicators only after successful backend verification.
- **Inputs:** Backend-verified Stripe payment result.
- **Expected Behavior:** The system records Payment Attempt Status **Paid** only after successful backend verification of that attempt. The system records Payment Attempt Status **Failed** only after the backend determines the attempt has failed or is not valid. On verified success for an eligible attempt, the system marks that payment attempt as **Paid** and updates the booking's overall payment outcome/summary to **Paid**. On failed/cancelled/invalid verification outcomes, the system records the corresponding attempt as **Failed** (or equivalent failed outcome) and does not mark the booking as paid. A failed attempt must not permanently mark the booking's overall payment outcome as failed if another attempt can be made. Untrusted redirects or callbacks must never change a payment attempt status or booking payment outcome to **Paid**.
- **Outcome:** Financial state remains consistent and trustworthy.

#### FR-PAY-008 Duplicate and Post-Success Payment Prevention
- **Description:** The system shall prevent duplicate successful payment processing and prevent further payment attempts after a verified successful payment for the same booking.
- **Inputs:** Repeated payment initiation, retry attempts after success, or repeated Stripe redirects/webhooks/event notifications/verification responses.
- **Expected Behavior:** The system detects already-paid/verified-success bookings and rejects new payment initiation attempts for that booking. It also handles repeated Stripe redirects/webhooks/event notifications/verification responses idempotently so the same internal payment attempt or booking is not processed as multiple successful payments. Unique internal transaction ID enforcement and retry history for failed attempts must be preserved.
- **Outcome:** Double-charging and inconsistent payment records are prevented while failed-attempt retries remain supported before success.

#### FR-PAY-009 Payment Status Tracking
- **Description:** The system shall maintain payment statuses including Pending, Paid, Failed, and Refunded.
- **Inputs:** Payment lifecycle events and backend verification outcomes.
- **Expected Behavior:** The system stores and exposes current Payment Attempt Status values and the booking's overall payment outcome/summary in relevant user/admin views. Each attempt record retains its own status/history and includes its internal transaction ID and, when available, the Stripe transaction/payment identifier. Failed attempts remain visible in payment history and do not permanently mark the booking's overall payment outcome as failed if another attempt can be made. Once any attempt is successfully verified, the booking's overall payment outcome becomes **Paid**.
- **Outcome:** Users and admins can understand transaction state, including failed and retried attempts, with clear internal/Stripe identifier separation.

#### FR-PAY-010 Frontend Payment Amount Tamper Protection
- **Description:** The system shall reject client-side attempts to manipulate payable amount or package pricing.
- **Inputs:** Payment or booking request payload from client.
- **Expected Behavior:** The backend ignores untrusted amount fields and validates payable amount against the booking's immutable stored total booking amount (booking-time price snapshot). For existing bookings, the system must not recalculate payable amounts from the package's current price.
- **Outcome:** Payment integrity is enforced server-side and existing booking payable amounts remain unchanged.

### 3.7 Module: AI Catering Assistant (AI)

#### FR-AI-001 AI Assistant Availability
- **Description:** The system shall provide an AI-powered chatbot named "CaterPro Assistant" in the frontend.
- **Inputs:** User opens chat interface and submits a message.
- **Expected Behavior:** The UI displays a conversational interface with message history for the current session and a loading indicator during response generation.
- **Outcome:** Users can interact with the assistant.

#### FR-AI-002 Package Recommendation and Guidance
- **Description:** The system shall enable the assistant to help users with package recommendations and platform guidance.
- **Inputs:** User questions about event type, estimated guest count, budget, food preferences, package contents, pricing, booking, and payment procedures.
- **Expected Behavior:** The assistant responds with relevant guidance and suggests suitable packages/menu combinations based on available platform data.
- **Outcome:** Users receive practical decision support.

#### FR-AI-003 Data-Grounded AI Responses
- **Description:** The system shall ground package recommendations in actual available platform data.
- **Inputs:** User query; platform package/menu/pricing data retrieved by backend.
- **Expected Behavior:** The backend supplies relevant platform data/context to the AI provider; the assistant must not invent package prices or availability.
- **Outcome:** AI recommendations are trustworthy and consistent with platform records.

#### FR-AI-004 AI Security and Error Handling
- **Description:** The system shall secure AI provider credentials and handle AI failures gracefully.
- **Inputs:** AI request; provider success/failure response.
- **Expected Behavior:** AI API keys remain on the backend; frontend receives safe error messages when AI service fails/timeouts occur.
- **Outcome:** AI integration does not expose secrets and does not break the user experience.

### 3.8 Module: Notifications, UX States, and Error Handling (UX)

#### FR-UX-001 Loading States
- **Description:** The system shall display loading indicators/skeletons during data fetches, authentication, form submissions, and payment processing.
- **Inputs:** Async operation start/end.
- **Expected Behavior:** UI shows visible loading feedback and avoids blank screens during pending operations.
- **Outcome:** Users understand system progress.

#### FR-UX-002 Empty States
- **Description:** The system shall display meaningful empty states when no data is available.
- **Inputs:** Empty API responses (e.g., no packages, no bookings, no transactions).
- **Expected Behavior:** UI shows contextual empty-state messaging and optional next action.
- **Outcome:** Users are not confused by missing data.

#### FR-UX-003 Error Pages and Error Messaging
- **Description:** The system shall provide custom error handling for not-found, unauthorized access, and API/server failures.
- **Inputs:** Invalid route, unauthorized access attempt, failed API request, unexpected server error.
- **Expected Behavior:** The system shows user-friendly error messages/pages and provides navigation recovery (e.g., return home).
- **Outcome:** Errors are understandable and recoverable.

#### FR-UX-004 Toast/Feedback Notifications
- **Description:** The system shall display success and failure notifications for key user actions.
- **Inputs:** Action outcomes (login, registration, booking submission, booking decision, payment, profile updates, etc.).
- **Expected Behavior:** The UI shows clear toast/inline feedback messages for immediate action feedback.
- **Outcome:** Users receive immediate confirmation of outcomes.

#### FR-UX-005 In-App Notification Storage and History
- **Description:** The system shall store in-app notifications for customers so they can access their notification history.
- **Inputs:** Notification-triggering events (see FR-UX-006); authenticated customer notification list request.
- **Expected Behavior:** The system persists notification records for the target customer and provides a notification history view. Each notification record includes event type, message/content context, created timestamp, read/unread status, and related booking reference when applicable.
- **Outcome:** Customers can review past notifications after the initial toast or dashboard update.

#### FR-UX-006 Notification Events and Unread Status
- **Description:** The system shall create in-app notifications for confirmed booking/payment lifecycle events with an initial unread status.
- **Inputs:** Confirmed notification trigger events.
- **Expected Behavior:** The system creates a new notification for the affected customer for the following events only (MVP): **Booking Submitted**, **Booking Accepted**, **Booking Rejected**, **Event Progress Updated**, **Payment Successful**. Every newly created notification shall initially have **Unread** status. A L602 email notification is optional and excluded from MVP.
- **Outcome:** Customers receive consistent, trackable notifications for key booking/payment events.

#### FR-UX-007 Notification Read/Unread Management
- **Description:** The system shall allow customers to view and manage the read state of their own notifications.
- **Inputs:** Authenticated customer request to list notifications; request to mark a notification as read.
- **Expected Behavior:** The system allows customers to view both **Read** and **Unread** notifications (including filter/view by status where provided) and to mark their own notifications as **Read**. Customers shall only access and update their own notifications; backend authorization enforces ownership.
- **Outcome:** Customers can manage notification follow-up while notification privacy is preserved.

### 3.9 Module: Analytics and Reporting (ANL)

#### FR-ANL-001 Role-Based Dashboard Metrics
- **Description:** The system shall compute and display dashboard metrics for Customer, Catering Manager, and Admin roles.
- **Inputs:** Authenticated dashboard requests.
- **Expected Behavior:** The system aggregates role-relevant metrics (counts, Revenue Received totals based on backend-verified successful payments, pending/completed items, and completed bookings awaiting payment) and returns them for dashboard display. Failed payment attempts are not counted as Revenue Received.
- **Outcome:** Users see accurate operational summaries.

#### FR-ANL-002 MongoDB Aggregation for Analytics
- **Description:** The system shall use backend aggregation pipelines to generate analytics/statistics where required.
- **Inputs:** Analytics/reporting requests.
- **Expected Behavior:** The backend computes metrics such as total bookings for each Catering Manager across the platform (grouped by `managerId`), monthly Revenue Received (backend-verified successful payments only), booking status distribution, most popular packages, platform-wide admin statistics, and completed bookings awaiting payment. Failed payment attempts are tracked separately and are not counted as Revenue Received.
- **Outcome:** Dashboard analytics are consistent and scalable.

## 4. External Interface Requirements

### 4.1 User Interface Requirements
- The system shall provide a responsive web UI for mobile, tablet, and desktop.
- The system shall use a consistent visual identity, typography, spacing, and component styling across public pages and dashboards.
- Dashboards shall include role-specific navigation and responsive layouts for tables/cards/charts.
- The system shall provide confirmation dialogs for destructive or high-impact actions (e.g., delete package, cancel booking).

### 4.2 API Interface Requirements
- The backend shall expose authenticated and public REST-style APIs (exact endpoints to be defined in API documentation).
- Protected endpoints shall require valid authentication and role authorization.
- API responses shall use consistent success/error structures suitable for frontend handling and testing.
- Validation errors shall return meaningful messages and appropriate HTTP status codes.

### 4.3 Software/Integration Interface Requirements
- **Authentication:** BetterAuth with MongoDB adapter and JWT-based verification for protected backend operations.
- **Database:** MongoDB.
- **Payment Gateway:** Stripe (selected provider; Stripe Test Mode planned for integration/testing).
- **AI Provider:** Gemini API or another suitable AI provider.

### 4.4 Data and Security Interface Requirements
- Secrets (DB credentials, auth secrets, AI keys, Stripe/payment secrets) shall be stored in environment variables.
- Payment verification shall use Stripe's supported server-side verification mechanisms; callback or redirect data alone shall not be treated as payment success.
- AI requests shall be executed server-side to protect provider credentials.

## 5. Data and Validation Requirements (Cross-Cutting)

#### FR-DATA-001 Input Validation (Frontend and Backend)
- **Description:** The system shall validate all user-submitted forms on both frontend and backend.
- **Inputs:** Registration/login/profile/package/booking/category/admin action payloads.
- **Expected Behavior:** Invalid or incomplete data is rejected with field-level or form-level messages; backend validation remains authoritative.
- **Outcome:** Data integrity and user feedback are maintained.

#### FR-DATA-002 Booking Date and Guest Count Validation
- **Description:** The system shall validate event dates and guest counts for booking requests.
- **Inputs:** Event date, guest count, package minimum guest requirement.
- **Expected Behavior:** The system rejects invalid dates and guest counts below minimum or otherwise invalid values.
- **Outcome:** Bookings are operationally feasible and consistent.

#### FR-DATA-003 Pricing and Payment Field Protection
- **Description:** The system shall prevent client-side manipulation of package prices and booking/payment amounts.
- **Inputs:** Any client request containing price/total/payment amount fields.
- **Expected Behavior:** The server ignores or rejects untrusted monetary fields. For new bookings, it uses backend-calculated values from stored package data at booking creation time. For existing bookings, it uses the immutable stored booking-time price snapshot and stored total booking amount and must not use the package's current price.
- **Outcome:** Financial calculations remain trustworthy and existing booking payable amounts remain unchanged after package price updates.

#### FR-DATA-004 Auditability of Transactions
- **Description:** The system shall retain payment attempt records with status and identifiers for audit and support.
- **Inputs:** Payment lifecycle events.
- **Expected Behavior:** Payment attempt records (including failed attempts and retries) remain queryable by authorized roles according to access rules. Each record includes the backend-generated unique internal transaction ID (source-of-truth identifier for the attempt) and, when provided, Stripe's own transaction/payment identifier stored as a separate field.
- **Outcome:** Payment disputes, retries, reconciliation, and operational reviews can be supported.

## 6. Non-Functional Requirements (NFR)

### 6.1 Security
- **NFR-SEC-001:** The system shall enforce RBAC for all protected routes and APIs.
- **NFR-SEC-002:** The system shall store secrets and credentials in environment variables and shall not expose them to the client.
- **NFR-SEC-003:** The system shall verify payment outcomes server-side using Stripe's supported verification mechanisms before marking a payment attempt or booking payment outcome as paid. Payment Attempt Status **Paid** may be recorded only after successful backend verification; **Failed** may be recorded only after the backend determines the attempt has failed or is not valid. A callback or redirect alone must never mark a payment as successful.
- **NFR-SEC-004:** The system shall prevent unauthorized cross-user data access by enforcing ownership checks.
- **NFR-SEC-005:** The system shall validate and sanitize/encode user-displayed content as appropriate to reduce injection and XSS risks.
- **NFR-SEC-006:** The system shall protect privileged role assignment actions from unauthorized use.

### 6.2 Performance
- **NFR-PERF-001:** The system shall perform package search/filter/sort/pagination via backend queries to support scalable data access.
- **NFR-PERF-002:** The system shall use backend aggregation pipelines for dashboard analytics instead of computing all analytics on the frontend.
- **NFR-PERF-003:** The system should return common API list/detail responses within an acceptable time under normal load (target to be finalized in test planning).
- **NFR-PERF-004:** The system shall provide loading feedback for operations exceeding immediate response expectations.

### 6.3 Reliability and Availability
- **NFR-REL-001:** The system shall handle Stripe payment verification and redirect/webhook/event-notification processing idempotently to prevent duplicate successful processing, while preserving failed-attempt retry history, per-attempt status history, and unique internal transaction ID enforcement.
- **NFR-REL-002:** The system shall preserve historical booking records when packages are removed or managed, according to approved safeguards.
- **NFR-REL-003:** The system shall display meaningful error states when external services (payment/AI) fail.
- **NFR-REL-004:** The deployed system shall support refresh-safe routing for public and private pages.
- **NFR-REL-005:** Live Stripe payment processing shall be enabled only after production merchant-account eligibility is verified for a supported country (Bangladesh is currently not listed as a supported merchant country).

### 6.4 Usability and Accessibility
- **NFR-USA-001:** The system shall provide a clear, consistent, and professional UI across pages and dashboards.
- **NFR-USA-002:** The system shall provide understandable validation and error messages.
- **NFR-USA-003:** The system shall provide visible status indicators for booking and payment states.
- **NFR-USA-004:** The system should follow basic accessibility practices (semantic structure, labels, keyboard-accessible controls, sufficient contrast).

### 6.5 Responsiveness and Compatibility
- **NFR-RES-001:** The system shall be usable on mobile, tablet, and desktop screen sizes.
- **NFR-RES-002:** Dashboard tables/cards/charts shall adapt to smaller screens without loss of core functionality.
- **NFR-RES-003:** The system should support modern evergreen browsers used by target users (specific browser matrix to be defined in test plan).

### 6.6 Maintainability and Auditability
- **NFR-MAI-001:** Requirements, APIs, and data models shall be documented to support traceability to tests and implementation.
- **NFR-MAI-002:** The system shall log or persist sufficient transaction and status-change data for operational troubleshooting and audit (implementation details to be defined in architecture).

## 7. Status Model Notes (Conceptual Separation)

### 7.1 Booking Status (Required)
- **Pending** – Booking request submitted and awaiting manager decision.
- **Confirmed** – Booking request accepted by manager.
- **Rejected** – Booking request rejected by manager.
- **Cancelled** – Pending booking request cancelled by customer.

### 7.2 Event Progress (Required)
- **Not Applicable** – No service-delivery progress applies (used for Pending/Rejected/Cancelled bookings).
- **Not Started** – Booking accepted but service preparation has not started.
- **Preparation** – Catering Manager has started preparing for the event.
- **In Progress** – Catering service is currently being provided.
- **Completed** – Catering service has been successfully delivered.

### 7.3 Payment States (Required)
#### Payment Attempt Status (per attempt; each attempt retains its own status/history)
- **Pending** - Payment attempt initiated/awaiting confirmation.
- **Paid** - Payment attempt verified successfully by the backend.
- **Failed** - Payment attempt failed or was determined invalid/not successful by the backend.
- **Refunded** - Payment refunded (workflow details pending clarification).

#### Booking Payment Outcome/Summary (overall booking payment state)
- **Paid** - A booking has a backend-verified successful payment (once any attempt is successfully verified, the booking's overall payment outcome becomes Paid).
- **Awaiting Payment / Unpaid** - No verified successful payment exists yet (including when the booking is eligible for payment but no attempt has succeeded).
- **Failed (attempt-level only, not permanent booking outcome)** - A failed attempt does not permanently mark the booking's overall payment outcome as failed if another attempt can be made.

### 7.4 Conceptual Rules
- **Booking status**, **event progress**, and **payment status** are separate concepts and shall be stored/evaluated separately.
- **Payment Attempt Status** (individual attempt) and **Booking Payment Outcome/Summary** (overall booking) are related but distinct concepts and must be represented distinctly in UI/API/data models where applicable.
- Rejected and Cancelled bookings must have **Event Progress = Not Applicable**.
- A newly accepted booking starts with **Booking Status = Confirmed** and **Event Progress = Not Started**.
- Normal MVP event-progress completion follows **Not Started -> Preparation -> In Progress -> Completed**; normal MVP completion is performed from **In Progress** to **Completed**. Skipped, reverse, or exception transitions are not introduced.
- Customer payment becomes available only after **Event Progress = Completed** (and only for eligible confirmed bookings with no verified successful payment).
- A booking may have **Event Progress = Completed** while no payment attempt is yet **Paid** (awaiting payment).
- A **Failed** payment attempt does not change booking status or event progress; it does not permanently mark the booking's overall payment outcome as failed if another attempt can be made, and the customer may retry with a new payment attempt.
- Once a booking has a verified successful payment, the booking's overall payment outcome becomes **Paid** and further payment attempts for that booking must be prevented.

### 7.5 Source Terminology Note: Booking Completion
Source requirement lines A L38, L335, L344, L426, L427, and L436 describe a booking as being marked **Completed**. The authoritative model remains the separate Booking Status and Event Progress model defined above: service completion is represented by **Event Progress = Completed**, while **Booking Status remains Confirmed**. No `Completed` Booking Status value is introduced. This wording conflict is documented here so that downstream documents do not silently change the lifecycle model.

## 8. Pending Clarifications (Unresolved)

The following items are unresolved and must not be treated as confirmed requirements until approved:

1. **Quotation terminology vs fixed-price no-negotiation model**
   - A L434 states that no quotation, negotiation, advance payment, or partial payment system should be implemented.
   - A L501 requires notifying customers when a quotation is submitted, and A L601 lists optional PDF quotation generation.
   - Conflict exists between that wording and the confirmed no-negotiation, fixed-price, backend-calculated model. A L501 must not be silently reinterpreted as `Booking Submitted`.
   - Pending decision: standard terminology (booking request/booking details vs quotation) and whether any quotation artifact exists in MVP. No quotation collection, field, status, PDF artifact, or workflow is added by this SRS.

2. **Booking lifecycle transition rules (detailed) and confirmed-booking exception handling**
   - The canonical booking status and event progress values are defined in this SRS. For MVP cancellation behavior, only customer-initiated cancellation of a customer's own **Pending** booking is supported. After a booking is **Confirmed**, customer-initiated cancellation is not supported in MVP, and no manager-initiated cancellation workflow is defined for confirmed bookings in MVP.
   - Pending decision: complete transition matrix and role permissions for exceptional status changes (including any future confirmed-booking cancellation/exception handling). No cancellation, refund, penalty, or rescheduling policies for confirmed-booking exceptions are defined in MVP unless explicitly specified.

3. **Manager account creation/authorization flow (core decision resolved; details pending)**
   - **Resolved:** Every newly registered user receives the **Customer** role by default. Users cannot select or assign themselves the **Manager** or **Admin** role during registration. A Customer who wants Catering Manager access must go through an Admin-controlled approval process. Only an authorized Admin can approve the request and change the user's role to **Manager**. Rejected requests do not grant Manager access and the user remains a **Customer**. Backend authorization must prevent users from modifying their own roles or bypassing the approval process. Admin role assignment remains restricted to authorized Admin operations.
   - **Confirmed boundary:** Only an authorized Admin may change user roles (A L375) or activate/deactivate manager accounts (A L369).
   - **Pending details (not specified):** Detailed Manager-access request form fields, required documents, approval criteria, promotion criteria for Admin/Manager role changes, audit metadata, and session/dashboard/package/booking/display effects of manager deactivation. No deactivation behavior is inferred beyond the Admin-only authority boundary.

4. **Google social sign-up/login role assignment behavior (resolved)**
   - **Resolved:** Social sign-up/login is supported, but newly created accounts default to the **Customer** role and users cannot self-assign **Manager** or **Admin** roles. Manager access for social-auth users follows the same Admin-controlled approval process.

5. **Booking/Quotation details page purpose and access (core business rules resolved)**
   - **Resolved (purpose and required details):** The system shall provide a booking details view that shows booking reference/date, customer and manager information, package/menu information, event type, event date/location/guest count, booking-time price snapshot and total, booking status, event progress, booking payment outcome/summary, and payment attempt history.
   - **Resolved (role-based access):** Customers can view only their own booking details. Catering Managers can view booking details for bookings belonging to their own packages. Admins can view all booking details. Backend authorization must enforce these access rules.
   - **Implementation/architecture decision (not an unresolved business requirement):** Whether this is delivered as a shared reusable details page or role-specific routes/pages (and any redirect behavior) is an implementation/presentation decision, as long as the resolved access rules and required booking details are satisfied.

6. **Refund workflow and authority**
   - Refunded-attempt views are required for Manager/Admin monitoring where applicable, and payment method display is required where a method value is available; exact payment-method values remain pending.
   - "Refunded" status is referenced for tracking/display, but no refund initiation/approval/processing workflow or authority is defined.
   - Pending decision: whether refunds are supported operationally in MVP and who/what triggers them.

7. **Review feature specification (core decision resolved; details pending)**
   - **Resolved:** Customers may submit a review only for their own booking when its **Event Progress = Completed**. Each review must include a rating from 1 to 5 stars. Written review text is optional. Only one review is allowed per booking. Backend must enforce booking ownership, completion eligibility, rating validation, and one-review-per-booking restrictions. Successful payment is not required before submitting a review.
   - **Pending details (not specified):** Review editing, deletion, moderation, and visibility-management rules, and any additional review fields/UX beyond the confirmed core rules. Testimonials are conditional ("if available" per A L163 and FR-PUB-002); a review does not automatically become a public testimonial. Any testimonial source, approval, moderation, or publication rule remains pending.

8. **Notification mechanism scope (core mechanism resolved; event list confirmed)**
   - **Resolved:** In-app notifications are stored so customers can access notification history. Every newly created notification initially has **Unread** status. Customers can view both **Read** and **Unread** notifications and can mark their own notifications as **Read**. Customers can only access and update their own notifications. Confirmed MVP notification events are: **Booking Submitted**, **Booking Accepted**, **Booking Rejected**, **Event Progress Updated**, **Payment Successful**.
   - **Unchanged scope:** A L602 email notification for booking submission is optional and excluded from MVP.
   - **Source traceability:** A L500 confirms accepted/rejected notifications and A L502 confirms payment-success notifications.
   - **Scope note:** No email or SMS notification requirements are included in MVP. Any email/SMS notification capability remains out of MVP scope unless separately approved.

9. **Currency and localization standard (partially resolved)**
   - **Resolved:** BDT is the project business display currency.
   - **Pending details (not specified):** Currency formatting/localization rules and confirmation of Stripe account settlement/presentment support for the project's use case before deployment (do not assume support without verification).

10. **Stripe transaction/payment identifier field naming and format (details pending)**
    - **Resolved:** The CaterPro backend generates a unique internal transaction ID for every payment attempt and uses it as the source-of-truth identifier. The internal transaction ID is sent to Stripe during payment initiation. Stripe's own transaction/payment identifier is stored separately when provided. Internal and Stripe identifiers remain separate fields with distinct purposes. Backend payment verification must validate payment using Stripe's supported server-side verification mechanisms and correlate the result with the correct internal payment attempt. A callback or redirect alone must never mark a payment as successful.
    - **Pending details (not specified):** Exact field names in the data model/API payloads and any Stripe-specific identifier format/verification response shape (do not assume specific Stripe API behavior or unsupported capabilities).

11. **Package availability status and visibility rules (pending values and behavior)**
    - The confirmed split is: Catering Manager-controlled availability status (A L306) and Admin-controlled visibility (A L386).
    - Package CRUD and Admin moderation requirements exist, but the SRS does not define allowed values, transitions, or which states make a package publicly visible, selectable for new bookings, or unavailable.
    - Pending decision: allowed values, who may change each field within the confirmed authority split, and how each field affects public listing, package-detail access, and booking eligibility. No value set or package-availability business policy is confirmed by this note.

12. **Booking event type values (pending)**
    - A L318 requires event type in manager booking views, A L461 includes event type in AI assistant inputs, and FR-CUS-002/003 require a non-empty value.
    - Pending decision: whether a controlled value set is ever approved. No enum or controlled values are defined by this SRS.

13. **Admin issue/fraud handling data model and workflow (pending)**
    - A L404 requires Admin handling of reported booking issues, and A L405 requires Admin management of inappropriate/fraudulent booking activity. FR-ADM-007 confirms the responsibility.
    - Pending decision: report fields, categories, status values, actor permissions, resolution rules, and any supporting data model or workflow. No report collection, workflow, or resolution policy is defined by this SRS.

## 9. Traceability and Next-Step Mapping (Planning Aid)

The requirements in this SRS are structured to support downstream mapping as follows:
- **API Documentation (`07-api-documentation.md`):** Map FR IDs to endpoints, request/response schemas, auth roles, and error codes.
- **Database Design (`06-database-design.md`):** Map FR IDs to collections/entities, fields, relationships, indexes, and status fields (booking vs payment).
- **Test Plan (`09-test-plan.md`):** Map FR/NFR IDs to test cases (functional, role-based access, validation, payment verification, AI safety, responsiveness).
- **Business Rules (`04-business-rules.md`):** Expand confirmed constraints (pricing, role permissions, payment eligibility, status transitions) into rule-level statements.

## 10. Acceptance Criteria Summary (High-Level)

The SRS is considered satisfied for MVP planning when:
- All mandatory functional and non-functional requirements above are implemented and verified.
- Confirmed business decisions (roles, fixed-price packages, backend-calculated/verified full payment after completion, no negotiation/partial/advance payment, data-grounded AI) are preserved.
- Pending clarifications are resolved and reflected consistently in downstream documents before implementation of affected behaviors.
- Booking status and payment status remain conceptually and technically separate across UI, API, and data models.
- Booking completion wording does not introduce a `Completed` Booking Status value; completion remains Event Progress = `Completed`.
- Each booking request captures a non-empty event type without an invented enum.
- Manager-controlled package availability status and Admin-controlled package visibility remain separate fields with values and behavior still pending where unresolved.
- Platform-wide total bookings per Catering Manager are available from backend aggregation.
- Quotation, issue/fraud report, and testimonial workflows are not introduced while their related items remain pending.