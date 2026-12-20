# 01 - Project Overview

## 1. Project Introduction

**Project Name:** CaterPro – Catering Service Management Platform

**Document Purpose:** This document provides the initial project overview for CaterPro based on the approved project requirements and confirmed planning decisions. It is intended to align stakeholders on the problem, goals, scope, and key requirement clarifications before detailed specification and implementation.

**Status Note:** This is a first-draft planning document. Items that are not explicitly confirmed in the approved requirements or approved decisions are marked as **Assumption** or **Pending Clarification**.

### 1.1 Documentation Policy

- The original project requirements brief used during internal development is an **internal development reference only**.
- Final project documentation, README, application UI, and deployed website must **not** mention the internal requirements brief file and must **not** refer to the project as an assignment.
- All mandatory requirements must be documented naturally in the relevant SRS, business rules, architecture, API, testing, and other design documents.
- Confirmed business decisions must remain consistent across all project artifacts.
- The original internal requirements brief filename must not be included in final documentation.

## 2. Problem Statement

Booking catering services for events such as weddings, birthdays, corporate meetings, family gatherings, and other occasions is often complex and fragmented.

**Current pain points:**
- Customers often need to contact multiple catering businesses to compare packages, discuss menus, negotiate prices, and confirm availability.
- Catering businesses need an organized system to manage customer inquiries, event schedules, menus, payments, and ongoing bookings.

**Problem to solve:** Provide a centralized, role-based platform that simplifies catering discovery, booking management, event tracking, and post-service payment for customers and catering businesses.

## 3. Project Objectives

1. Build a centralized platform for discovering and comparing catering services/packages.
2. Provide an organized booking and event management workflow for customers and catering managers.
3. Provide dedicated dashboards for Admin, Catering Manager, and Customer roles.
4. Present transparent fixed-price package information and booking totals.
5. Support secure online payment after successful service completion.
6. Enable efficient handling of customer requests, booking status updates, and event schedules.
7. Deliver a professional, responsive, and secure full-stack web application that satisfies the approved project requirements.

## 4. Target Users and Stakeholders

### 4.1 Primary Roles (Confirmed)

| Role | Description | Primary Responsibilities |
|---|---|---|
| **Admin** | Platform administrator with full platform control | Manages platform activities, users, catering managers, categories, packages, bookings, and transactions |
| **Catering Manager** | Catering business/operator account | Manages catering packages/menus, booking requests, confirmed events, event progress, and revenue/payment visibility |
| **Customer** | End user booking catering services | Explores packages, submits booking requests, tracks bookings/events, pays after completion, and submits reviews |

### 4.2 Stakeholders

- **Customers:** Need a simple way to find suitable catering packages and manage event bookings.
- **Catering Managers / Catering Businesses:** Need tools to manage offerings, requests, schedules, and service delivery.
- **Admin / Platform Owner:** Needs oversight, moderation, and operational control across the platform.
- **Project Reviewers / Evaluators:** Will assess functionality, quality, security, design, and requirement compliance.

## 5. Proposed Solution and Workflow

CaterPro is an online catering service management platform that connects customers with professional catering businesses. Customers can explore fixed-price catering packages, review included menu items, submit booking requests, and manage bookings through a single platform. Catering businesses manage packages, requests, bookings, and event completion through dedicated dashboards.

### 5.1 High-Level Workflow (Confirmed)

1. A customer visits CaterPro and explores available catering packages.
2. The customer selects a package and views its fixed price, included menu items, and other details.
3. The customer submits a booking request with event information (event date, location, expected number of guests, and special requirements).
4. The Catering Manager receives and reviews the booking request.
5. The Catering Manager accepts or rejects the booking request based on availability and other requirements.
6. If accepted, the booking becomes **Confirmed**. **No payment is required at this stage.**
7. The Catering Manager prepares for the event and updates event progress.
8. After successful service delivery, the Catering Manager marks the booking as **Completed**.
9. The customer can then pay the full booking amount through the integrated payment gateway.
10. After successful backend payment verification, the payment status is updated to **Paid**.
11. The customer can submit a review for the completed catering service.

### 5.2 Event Status Workflow (Required)

- **Confirmed** – Catering Manager has accepted the booking request.
- **Preparation** – Catering Manager has started preparing for the event.
- **In Progress** – Catering service is currently being provided.
- **Completed** – Catering service has been successfully delivered.

### 5.3 Payment Workflow Summary (Confirmed)

- Packages have a fixed price per person.
- Total booking amount is calculated by the backend using package price and guest count.
- Customer pays the full amount in a single transaction only after booking status becomes **Completed**.
- Payment status is updated only after successful server-side payment verification.

## 6. Core Features

### 6.1 Platform & Access

- Public website with responsive navigation and professional landing page.
- Role-based authentication and authorization for Admin, Catering Manager, and Customer.
- Protected routes and protected backend APIs.

### 6.2 Authentication & Account Management

- Registration with name, email, password, and profile information.
- Email/password login and Google social authentication.
- Unique email validation and password validation.
- Default role for newly registered users: **Customer**.
- Catering Manager accounts created through Admin authorization/approval process (not self-assigned).
- Secure logout and persistent authenticated sessions after reload.

### 6.3 Customer-Facing Features

- Browse featured and all catering packages.
- View package details including included menu items and fixed per-person price.
- Search/filter/sort packages (including backend-query-based search/filter/sort/pagination capability).
- Submit booking requests with event details.
- View/manage own bookings, booking details, and booking/event progress.
- Cancel pending booking requests.
- Pay full amount after service completion.
- View payment history.
- Manage profile information.
- Submit review for completed catering service (per workflow).

### 6.4 Catering Manager Features

- Dashboard overview with package/booking/event/revenue metrics.
- CRUD management for own catering packages (including embedded menu items).
- Review booking requests and accept/reject them.
- Manage confirmed events and update event progress.
- View payment/revenue overview and transaction details (read/monitoring perspective).
- Manage business and personal profile information.

### 6.5 Admin Features

- Dashboard overview with platform-wide statistics.
- Manage catering managers (view, authorize/add, activate/deactivate, view related packages/bookings).
- Manage customers (view, search, view details, and role changes as specified in project requirements).
- Manage all catering packages across the platform (view/search/filter/details/update/remove/manage visibility as specified).
- Manage catering categories (CRUD).
- Manage all bookings and reported issues.
- Manage/monitor transactions and revenue.

### 6.6 Payment Features

- SSLCommerz or Stripe integration (one selected payment gateway).
- Pay-after-service-completion model.
- Full-payment single transaction only.
- Transaction storage, unique transaction ID, and payment status tracking.
- Backend verification before payment status update.
- Duplicate payment prevention.

### 6.7 AI Feature (Mandatory)

- AI-powered chatbot named **CaterPro Assistant**.
- Helps customers understand packages, pricing, and booking/payment FAQs.
- Recommends suitable packages based on actual available platform data.
- Must not invent package prices or availability.
- Uses Gemini API or another suitable AI provider.
- AI API keys must remain secure on the backend.
- Frontend chat interface with loading and graceful error handling.

### 6.8 Cross-Cutting Quality Requirements

- Responsive design (mobile/tablet/desktop).
- Loading, empty, and error states.
- Frontend and backend form validation.
- Toast/notification feedback for key actions.
- Secure handling of environment variables and credentials.
- Deployment-ready behavior (no CORS/404/504 issues on required flows; refresh-safe routing; auth/payment work in production).

## 7. Project Scope and Out of Scope

### 7.1 In Scope (Current MVP)

- Three-role system: **Admin, Catering Manager, Customer**.
- Fixed-price catering packages with included menu items.
- Booking request submission by customers.
- Manager accept/reject booking requests.
- Event progress tracking through defined statuses.
- Full payment only after event completion (pay-after-service model).
- Backend-calculated and backend-verified payment amounts.
- AI assistant for package recommendation and platform/help guidance using actual platform data.
- Role-based dashboards and required pages defined in the approved project requirements.
- Required advanced capabilities: backend-query-based search/filter/sort/pagination for packages, JWT verification + RBAC, and MongoDB aggregation analytics for dashboard statistics.

### 7.2 Out of Scope (Confirmed for Current MVP)

- Advance/down-payment support (future enhancement only).
- Partial payments.
- Price negotiation or quotation-based price changes.
- Any feature that allows manager/customer to alter per-booking package pricing.

### 7.3 Optional / Bonus Scope (Not Core MVP Commitment)

The following optional enhancements are identified but are **not confirmed MVP commitments** unless later approved:
- PDF quotation generation.
- Email notifications.
- Wishlist.
- Event calendar for managers.

**Note:** Optional items that mention "quotation" or "quotation received" must be reconciled with the confirmed no-negotiation/no-quotation MVP decision before implementation (see Section 10).

## 8. Technology Overview

### 8.1 Required Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), Tailwind CSS, HeroUI / DaisyUI / ShadCN UI, TypeScript / JavaScript, Framer Motion / Motion |
| Authentication & Authorization | BetterAuth, MongoDB Adapter, JWT with Role-Based Authentication |
| Backend | Express.js, MongoDB, TypeScript (if enough knowledge) / JavaScript |
| Payment | SSLCommerz / Stripe |
| AI Integration | Gemini API / Any suitable AI API |

### 8.2 Technology/Implementation Notes (Non-binding until finalized)

- **Assumption:** A single MongoDB database will be used for application data, with collections designed to support the required workflows.
- **Assumption:** The frontend and backend will be deployed as separate deployable units (common for Next.js + Express), but exact deployment architecture is pending documentation in the deployment guide.
- **Assumption:** One payment provider (SSLCommerz or Stripe) will be selected for implementation; both are not required simultaneously.

## 9. Constraints and Assumptions

### 9.1 Constraints (Confirmed by Approved Requirements and Decisions)

- Must follow approved project requirements and the confirmed business workflow.
- Three roles only: Admin, Catering Manager, Customer.
- Fixed-price package model; total amount = package price per person × guest count.
- Backend must calculate and verify all payment amounts.
- No advance/down payment, no partial payment, no price negotiation in current MVP.
- AI assistant must use actual platform data for recommendations and must not invent prices or availability.
- Frontend config keys and MongoDB credentials must be secured via environment variables.
- Private routes/APIs must be protected with proper authentication and role-based authorization.
- Payment status changes must be backend-verified; managers cannot manually mark bookings as paid.
- Deployment must be functional (no CORS/404/504 issues on required flows; refresh-safe routes; auth/payment work in production).

### 9.2 Assumptions (To Be Validated)

- **Assumption:** "Review" submission (workflow step 11) includes at least rating/text feedback for a completed service; exact fields and moderation rules are pending.
- **Assumption:** A customer can have multiple bookings and view historical records.
- **Assumption:** "Cancel pending booking requests" means only the customer can cancel while status is pending; admin/manager cancellation rules are pending.
- **Assumption:** Currency display is BDT in examples, but currency configuration/formatting standard is pending.
- **Assumption:** "Unique transaction ID" may refer to a platform-generated ID and/or gateway transaction reference; exact storage model is pending.
- **Assumption:** Package deletion for managers may be restricted/soft-handled when bookings exist to preserve historical records (project requirement states this constraint).

## 10. Important Requirement Clarifications

This section records approved decisions, ambiguities, and potential conflicts that must be resolved before detailed design/implementation.

### 10.1 Confirmed Decisions (Approved)

- CaterPro has three roles: **Admin, Catering Manager, and Customer**.
- Customers select **fixed-price catering packages** and submit booking requests.
- Managers can **accept or reject** booking requests.
- After event service completion, customers make the **full payment**.
- The **backend calculates and verifies** all payment amounts.
- **Advance/down-payment support is a future enhancement only** and is **NOT** part of the current MVP.
- **No price negotiation or partial payment** is allowed in the current MVP.
- The AI assistant must recommend packages using **actual platform data** and must **not invent prices or availability**.

### 10.2 Pending Clarification (Conflicts / Ambiguities in Requirements)

1. **"Quotation" terminology vs no-negotiation fixed-price model**
   - Source requirements include "Transparent package pricing and quotation management" (project overview), "Booking/Quotation Details Page" (layout), "Confirm your quotation" (workflow copy), "Notify customers when a quotation is submitted" (notifications), and optional "PDF Quotation Generation" for "approved catering quotations".
   - At the same time, requirements state fixed price per person, backend-calculated total, no quotation/negotiation/advance/partial payment, and manager cannot change package price or send quotations.
   - **Pending decision:** Standardize terminology (likely "Booking Request / Booking Details" and fixed-price estimate/booking summary) and define whether any "quotation" artifact exists in MVP.

2. **Booking status model vs payment/operational states**
   - Requirements define event statuses (Confirmed, Preparation, In Progress, Completed) and also reference Pending Requests, Confirmed Bookings, Completed Events, Cancelled? (not explicitly listed), and payment states (Pending, Paid, Failed, Refunded, Awaiting Payment).
   - **Pending decision:** Define canonical booking lifecycle statuses and separate payment status fields to avoid overlap/confusion.

3. **Manager account creation/authorization flow**
   - Registration requirements state "Catering Manager accounts must be created through the Admin's authorization or approval process."
   - Admin dashboard requirements also state "Add or authorize a catering manager" and "Change the role of the customers to Admin or Manager."
   - **Pending decision:** Clarify whether managers are invited/created by admin, approved after request, and/or promoted from customer accounts; define audit/safety rules.

4. **Google Sign Up / Login vs admin-controlled manager role assignment**
   - Social authentication is required, but manager/admin roles must not be self-assigned.
   - **Pending decision:** Define how role is assigned for social-auth users and whether manager onboarding is separate from public registration.

5. **"Booking/Quotation Details Page" access and purpose**
   - A single page is listed in the layout, but role-specific dashboard booking details routes also exist.
   - **Pending decision:** Confirm whether this is a shared page, a redirect, or role-specific views.

6. **Refund workflow details**
   - Payment statuses include **Refunded**, and admin can view refunded transactions, but no refund initiation/approval workflow is described.
   - **Pending decision:** Define whether refunds are manual admin records only, gateway-initiated, or out of MVP except status tracking.

7. **Review feature details**
   - The workflow states that a customer can submit a review after completion, but no review UI/page/fields/moderation requirements are specified.
   - **Pending decision:** Define review data model, visibility, and management rules.

8. **Notification mechanism scope**
   - Notifications are required (toasts and dashboard updates) and optional email notifications are listed separately.
   - **Pending decision:** Confirm in-app notification persistence (if any) vs toast-only behavior for MVP.

9. **Currency and localization**
   - Amount example uses BDT, but no explicit currency/localization requirement is stated.
   - **Pending decision:** Confirm currency standard, formatting, and whether multi-currency is out of scope.

10. **Transaction ID source of truth**
    - Requirements state "Generate a unique transaction ID for every payment" while gateway integrations also provide transaction references.
    - **Pending decision:** Define whether to store platform transaction ID, gateway transaction ID, or both.

## 11. Future Enhancements

The following are explicitly identified as future/out-of-current-MVP enhancements (or optional items pending approval):

- **Advance/down-payment support** (explicitly future enhancement; not in current MVP).
- Partial installment payments (not in current MVP).
- Price negotiation/quotation negotiation workflow (not in current MVP).
- Optional enhancements (if approved later): PDF quotation generation, email notifications, wishlist, event calendar.
- Additional enhancements may be considered after MVP requirements are met (**Pending product decision**; no additional features are committed in this document).

## 12. Success Criteria

The project overview will be considered aligned and the MVP successful when the following criteria are met:

### 12.1 Requirement Alignment

- All mandatory project requirements are preserved and traceable in subsequent SRS, business rules, architecture, API, testing, and other design documents.
- Confirmed business decisions in Section 10.1 are reflected consistently across all project artifacts.
- Final project documentation, README, application UI, and deployed website do not mention the internal requirements brief file and do not refer to the project as an assignment.

### 12.2 Functional Success (MVP)

- Users can browse packages, submit booking requests, and track booking/event progress by role.
- Managers can accept/reject requests and manage event completion workflow.
- Customers can pay full amount only after completion, with backend-calculated totals and backend-verified payment status updates.
- Admin can manage platform entities and monitor transactions/bookings as required.

### 12.3 Security & Integrity Success

- RBAC is enforced on frontend routes and backend APIs.
- Sensitive keys/credentials are stored in environment variables.
- Payment amount manipulation and unauthorized payment actions are prevented.

### 12.4 Quality & Delivery Success

- Responsive, professional UI with proper loading/empty/error states.
- Deployment works without critical routing/CORS/auth/payment failures.
- AI assistant provides useful, data-grounded responses without inventing prices or availability.
- Pending clarifications in Section 10.2 are resolved and documented in future specification/ADR updates.
