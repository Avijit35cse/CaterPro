# 10 - Deployment Guide

## 1. Document Control

| Field | Value |
|---|---|
| Project Name | CaterPro - Catering Service Management Platform |
| Document Title | Deployment Guide |
| Version | 0.1 (Draft) |
| Status | Draft - planned deployment procedure; nothing has been created or executed |
| Source Basis | `docs/01-project-overview.md`, `docs/02-srs.md`, `docs/04-business-rules.md`, `docs/05-system-architecture.md`, `docs/06-database-design.md`, `docs/07-api-documentation.md`, `docs/08-authorization-matrix.md`, `docs/09-test-plan.md` |
| Scope | Future monorepo hosting, two Vercel Projects, environment configuration, database preparation, Express-on-Vercel considerations, auth/security deployment, and release checks for the CaterPro MVP. |

## 2. Current State and Document Policy

At the time of this draft:

- No GitHub repository has been created for deployment.
- No Vercel account, Vercel Projects, or deployment configuration have been created.
- No MongoDB production/hosted database has been provisioned.
- No deployment has been performed.
- No custom domain is owned or required for the MVP.

All deployment steps below are **future instructions**, not completed actions. No real secret value, credential, or Admin password is included.

This guide also does not define application code, package commands, exact build scripts, or output directories until the actual package structure and lockfile are known.

Deployment-facing documentation and the deployed application must present CaterPro as a product without assignment-specific references.

## 3. Confirmed Deployment Decisions

| Area | Decision | Status |
|---|---|---|
| Repository strategy | **One GitHub monorepo** containing `Client/`, `Server/`, and `docs/` | Confirmed plan; repository not yet created |
| Frontend | Next.js application inside `Client/` | Confirmed |
| Backend | Express + TypeScript application inside `Server/` | Confirmed |
| Hosting provider | Vercel for both frontend and backend | Confirmed |
| Vercel project model | **Two separate Vercel Projects** connected to the **same GitHub repository** | Confirmed plan; projects not yet created |
| Frontend Vercel Project | Root Directory = `Client/` | Confirmed plan |
| Backend Vercel Project | Root Directory = `Server/` | Confirmed plan |
| Deployment URLs | Each Vercel Project receives its own Vercel-provided `.vercel.app` URL | Confirmed plan |
| Custom domain | Not owned or required; optional and outside MVP deployment plan | Confirmed |
| Database | Hosted MongoDB; provider and exact connection details remain configuration decisions | Confirmed need / configuration PENDING |
| Payments | Stripe Test Mode for MVP development/testing | Confirmed |
| AI | Gemini API called through the backend only | Confirmed |
| Secrets | Server secrets stay server-side; no server secret exposed through Next.js public variables | Confirmed |

Earlier architecture guidance listed generic alternatives for hosting the API. The confirmed choice of Vercel for both deployable units supersedes that generic option while preserving the separate frontend/backend deployment boundary.

## 4. Deployment Architecture

### 4.1 One Repository, Two Deployable Units

CaterPro uses **one GitHub repository**, not two GitHub repositories. The repository contains:

```text
CaterPro/
  Client/    # Next.js frontend
  Server/    # Express + TypeScript backend
  docs/      # Project documentation
```

Two Vercel Projects do **not** mean two codebases. They are two independent deployment configurations that import the same repository and build different Root Directories:

- **Frontend Vercel Project:** Root Directory `Client/`; produces the frontend `.vercel.app` URL.
- **Backend Vercel Project:** Root Directory `Server/`; produces the backend `.vercel.app` URL.

The frontend communicates with the backend through the backend's public HTTPS deployment URL. The backend connects to MongoDB and to Stripe/Gemini server-side.

Do **not** assume both applications share one Vercel domain. Under this selected approach they have separate deployment URLs.

### 4.2 Architecture Diagram

```mermaid
flowchart TB
    U[Users and Browsers] -->|HTTPS| FE[Frontend Vercel Project - Client]
    FE -->|HTTPS JSON and Bearer JWT| BE[Backend Vercel Project - Server]
    BE --> DB[(Hosted MongoDB Database)]
    BE --> ST[Stripe Test Mode]
    BE --> GM[Gemini API]
    BE --> BA[Better Auth and configured providers]

    subgraph REPO[One GitHub Monorepo]
        C[Client/]
        S[Server/]
        D[docs/]
    end

    C -->|Root Directory Client/| FE
    S -->|Root Directory Server/| BE

    FE --- FEURL[Vercel provided frontend URL]
    BE --- BEURL[Vercel provided backend URL]
```

### 4.3 Origin and URL Rules

- Vercel automatically provides deployment URLs; no custom domain must be purchased or configured for MVP.
- The frontend must use a **public backend API base URL** pointing to the backend Vercel deployment URL.
- Backend CORS and trusted-origin settings must allow the **actual deployed frontend origin**.
- Backend environment variables must include the correct frontend origin and Better Auth trusted-origin configuration.
- Preview/staging deployments should use their own frontend origins and backend URLs where available; exact promotion policy is PENDING.
- Production traffic uses HTTPS. Mixed HTTP/HTTPS calls must not be used.

## 5. Future Vercel Deployment Steps

The following steps are instructions to perform later. They have not been performed in this documentation task.

### 5.1 GitHub Monorepo Preparation

1. Initialize Git at the CaterPro repository root.
2. Maintain a single repository containing `Client/`, `Server/`, and `docs/`.
3. Add `.gitignore` requirements before committing:
   - `.env`, `.env.*`, and environment files containing real values.
   - Exception: placeholder-only `.env.example` files may be committed if they contain no secrets.
   - Dependency directories such as `node_modules/`.
   - Build output such as `.next/`, `dist/`, and `build/`.
   - Local Vercel configuration containing sensitive information, such as `.vercel/`.
   - Logs, coverage output, editor/OS files, and temporary files.
4. Verify no committed file contains API keys, database credentials, auth secrets, webhook secrets, or Admin credentials.
5. Push the monorepo to **one** GitHub repository.

### 5.2 Frontend Vercel Project

1. In Vercel, import the same GitHub repository.
2. Select the Next.js frontend project configuration.
3. Set **Root Directory** to `Client/`.
4. Confirm that Vercel detects the Next.js framework.
5. Configure frontend environment variables using only browser-safe values.
6. Deploy.
7. Record the generated frontend `.vercel.app` URL.
8. Verify the frontend calls the backend URL configured in its public API base setting.

Exact build command, output directory, and package-manager command are **PENDING** until the actual `Client/` package structure and lockfile are known.

### 5.3 Backend Vercel Project

1. In Vercel, import the **same** GitHub repository again as a separate Vercel Project.
2. Set **Root Directory** to `Server/`.
3. Configure the Express deployment according to the current official Vercel Express documentation.
4. Verify that the Express application entry point, export/listener structure, routing, middleware, and error handling are compatible with Vercel Functions.
5. Configure backend environment variables, including MongoDB, Better Auth, Stripe, Gemini, CORS, and trusted-origin settings.
6. Deploy.
7. Record the generated backend `.vercel.app` URL.
8. Use that URL as the frontend's public backend API base URL.
9. Configure the Stripe webhook endpoint, if used, to point to the deployed backend webhook receiver path defined by the implementation. The API contract currently documents the receiver path as a technical recommendation, so the deployed path must match the actual route.

Exact build command, output directory, package manager, and Vercel Functions adapter details are **PENDING** until the actual `Server/` package structure and lockfile are known.

### 5.4 Monorepo Deployment Behavior

- Both Vercel Projects may be connected to the same GitHub repository simultaneously.
- Each project uses its own Root Directory and independent environment configuration.
- A push to the shared repository may trigger deployment checks or deployments for both projects.
- Unaffected-project skipping can be configured where supported by Vercel, but the exact setting is implementation-dependent and **PENDING**.
- Frontend and backend deployment URLs remain separate; no shared Vercel domain is assumed.
- Rollback can be performed per Vercel Project because deployment history is project-specific.

## 6. Express on Vercel Technical Considerations

Express on Vercel runs through Vercel Functions rather than as a traditional always-running VPS process. The following must be verified during implementation and deployment preparation:

| Area | Requirement / Check | Status |
|---|---|---|
| Entry point and export shape | Confirm the Express app is exported or mounted in the form required by current Vercel Express guidance. Do not assume a plain `listen()` process is sufficient. | PENDING implementation check |
| Routing and middleware | Verify all `/api/v1/*` routes, auth middleware, validation, ownership checks, and centralized error handlers work under the function model. | PENDING implementation check |
| Persistent state | Do not rely on in-memory state for persistent application data. MongoDB is the persistent data store. | Confirmed constraint |
| Database connections | Reuse connections safely where appropriate across function invocations; avoid opening a new connection per request without need. | Technical consideration |
| Better Auth integration | Verify Better Auth Express handlers, primary session handling, JWT plugin, token retrieval, and JWKS publication work in the deployed function model. | PENDING version-dependent check |
| Stripe webhooks | Verify raw-body access and Stripe signature verification under Vercel; body parsing middleware order must not consume or transform the raw payload before verification. | PENDING implementation check |
| Webhook route | Confirm the deployed webhook path matches the backend route and Stripe dashboard/test configuration. | PENDING exact path/config |
| Request body parsing | Confirm JSON parsing for normal API routes does not break webhook verification. Webhook middleware ordering must be deliberate. | PENDING implementation check |
| Function limits | Check function duration, request payload size, memory, and bundle limits against the selected Vercel plan. | PENDING plan-dependent check |
| Background jobs | Do not assume long-running background processes are available. Any future async work needs a supported mechanism and separate decision. | Confirmed caution |
| Gemini requests | Verify request timeouts, upstream error mapping, and response handling under function execution limits. | PENDING implementation check |
| Cold starts | Account for cold starts in timeout design and client loading states; no specific latency target is confirmed. | Technical consideration |
| Logging | Use structured request IDs and avoid logging tokens, keys, raw webhook secrets, or sensitive personal data. | Recommended |

## 7. Environment Configuration

Separate Client and Server environment configuration. Do not place server-only secrets in Next.js public variables.

### 7.1 Client / Next.js Variables

| Category | Purpose | Public or Secret | Scope | Status |
|---|---|---|---|---|
| Public backend API base URL | Public HTTPS URL used by the frontend to call the backend Vercel deployment | Public | Local, preview/staging, production | Category confirmed; exact name/value PENDING |
| Frontend application origin / public app URL | Browser-safe self-origin or configuration needed by the selected client setup | Public | Local, preview/staging, production | Category confirmed; exact name PENDING |
| Better Auth client configuration | Client-side auth base URL and plugin/session settings required by the selected Better Auth version | Public only where required; never include secret server keys | Local, preview/staging, production | Version-dependent; exact names/values PENDING |
| Optional client-safe payment configuration | Only if the finally selected Stripe flow requires a browser-side publishable key or SDK | Public if used; otherwise omit | Local, preview/staging, production | Need and exact name PENDING; Stripe flow descriptor is unresolved |
| Public UI/config flags | Non-sensitive presentation or environment labels if needed | Public | Local, preview/staging, production | Exact need/name PENDING |

**Rule:** If a value could grant privileged access, sign data, call a paid provider, or read the database, it MUST NOT be a Next.js public environment variable.

### 7.2 Server / Express Variables

| Category | Purpose | Public or Secret | Scope | Status |
|---|---|---|---|---|
| MongoDB connection URI | Hosted database connection string and authentication details | Secret | Local, preview/staging, production | Provider/value PENDING; exact name PENDING |
| MongoDB database/config options | Database name, TLS/options, and environment-specific database selection where applicable | Secret or sensitive config | Local, preview/staging, production | Exact values PENDING |
| Better Auth secret | Signs/protects Better Auth configuration as required by selected version | Secret | Local, preview/staging, production | Exact name/value PENDING |
| Better Auth base URL | Backend/auth base URL used by Better Auth configuration | Config; may be URL-visible but not a secret | Local, preview/staging, production | Exact name/value PENDING |
| Better Auth trusted origins | Allowed frontend origins, including the actual deployed frontend `.vercel.app` URL | Config | Local, preview/staging, production | Requirement confirmed; exact names/values PENDING |
| Google OAuth provider credentials | Client ID and secret for Google sign-up/login where configured | Client ID may be public; client secret is Secret | Local, preview/staging, production | Exact names/values PENDING |
| JWT/JWKS verification config | JWKS endpoint, issuer, audience, expiration validation, and plugin values used by Express | Config; not a secret | Local, preview/staging, production | Version-dependent; exact names/values PENDING |
| Frontend origin / CORS allowlist | Actual frontend origin(s) allowed to call the backend | Config | Local, preview/staging, production | Requirement confirmed; exact name PENDING |
| Backend public API base URL | Backend origin used in auth/payment callback or configuration contexts | Config | Local, preview/staging, production | Exact name/value PENDING |
| Stripe secret key | Server-side Stripe API calls in Test Mode | Secret | Local, preview/staging, production | Test Mode confirmed; exact name/value PENDING |
| Stripe webhook signing secret | Verifies Stripe webhook signatures | Secret | Local, preview/staging, production | Exact name/value PENDING |
| Gemini API key | Server-side Gemini calls only | Secret | Local, preview/staging, production | Exact name/value PENDING |
| Gemini model/config | Optional model or request configuration | Config | Local, preview/staging, production | Exact need/name PENDING |
| Application environment | Distinguishes local, preview/staging, and production behavior | Config | Local, preview/staging, production | Exact name/value PENDING |
| Rate-limit configuration | Limits for auth-adjacent flows, AI chat, and payment initiation | Config | Local, preview/staging, production | Exact limits PENDING |
| Logging/audit configuration | Log level and audit-oriented settings | Config | Local, preview/staging, production | Exact names/values PENDING |

Each environment must have its own values. Do not reuse production secrets in local or preview environments. Live Stripe processing is not part of this MVP plan.

## 8. Database Preparation

The MongoDB production/hosted database has not been created. Preparation is a future task.

### 8.1 Provisioning and Access

- Choose a hosted MongoDB provider and deployment tier; provider and exact connection details are configuration decisions and remain **PENDING**.
- Use separate databases for local/test and production where the chosen provider supports it.
- Enforce TLS/secure connections where available.
- Use least-privilege database credentials; do not share credentials across environments.
- Restrict network access using provider-supported allowlists or private networking.
- Store the connection string only in server-side environment configuration.
- Verify the backend can connect from the deployed Vercel Functions environment.

### 8.2 Collections and Indexes

Create and verify the collections and indexes defined in `docs/06-database-design.md`:

- `users`
- `managerAccessRequests`
- `categories`
- `packages`
- `bookings`
- `paymentAttempts`
- `reviews`
- `notifications`

Required integrity points to verify:

- Globally unique backend-generated internal transaction ID on `paymentAttempts`.
- Separate Stripe identifier field with sparse/unique behavior only when provider guarantees make that safe; exact field behavior is **PENDING (SRS 8.10)**.
- Unique `reviews.bookingId` to enforce one review per booking.
- Ownership indexes supporting `customerId` and `managerId` scoped queries.
- Notification indexes supporting customer/read-state history.
- No cascade deletion of historical bookings, packages, payment attempts, reviews, or notifications.

### 8.3 Initial Admin and Seed Data

- **Initial Admin account:** Provision through a secure, controlled process after the identity system is deployed. Do not invent Admin credentials. The exact first-Admin bootstrap mechanism is **PENDING**; all normal Manager/Admin role changes must still follow the approved Admin-controlled authorization rules.
- **Categories:** Seed only real, approved categories needed for the MVP catalog.
- **Sample packages/bookings/payments:** Use test data only in test databases. Do not seed fake bookings or payment attempts into production.
- **Manager accounts:** Manager access must follow the Admin-controlled request/approval workflow in deployed environments; test-only role seeding must not be treated as production policy.
- **Featured package markers:** Database design supports a featured marker, but authority/visibility interaction is **PENDING (SRS 8.11)**.

### 8.4 Backup, Recovery, and Versioning

- Enable provider backups or snapshots where available; retention and recovery-point objectives are **PENDING**.
- Verify a restore procedure in a non-production database before relying on it.
- Keep migration/versioning notes for schema changes; exact migration tooling and version field strategy are **PENDING**.
- Never perform destructive data operations without a verified backup.
- Preserve immutable booking snapshots and payment attempt history during schema changes.

## 9. Authentication and Security Deployment

- Better Auth owns primary session handling: registration, email/password login, Google authentication, session restore, and logout.
- The Better Auth JWT plugin/client plugin provides JWTs separately from primary sessions. Verify the exact token retrieval mechanism against the installed version.
- Express verifies bearer JWT signatures using Better Auth JWKS and validates issuer, audience, and expiration before trusting identity.
- Express loads the current role from MongoDB on each protected request; JWT role claims are not the sole authorization source.
- The Better Auth Bearer plugin must not be used as a substitute for JWT verification in Express.
- Configure Better Auth trusted origins and backend CORS to include the actual deployed frontend origin.
- Keep cookies/session settings and redirect URLs aligned with the deployed frontend and backend URLs.
- Enforce RBAC and resource ownership server-side according to `docs/08-authorization-matrix.md`.
- Stripe secret key and webhook signing secret stay server-side; webhook signature verification is mandatory.
- Gemini API key stays server-side; Gemini calls occur only through the backend.
- Do not expose MongoDB credentials, auth secrets, JWT config secrets, or provider keys through Next.js public variables.
- Apply rate limiting to auth-adjacent flows, AI chat, and payment initiation; exact limits are **PENDING**.
- Verify no manual paid endpoint exists in deployment; payment state changes only through backend-verified processing.
- Verify refresh-safe routing for public and protected pages after deployment.
- Exact manager-deactivation effect on active sessions/JWTs is **PENDING implementation detail**.

## 10. Future Deployment Verification

After deployment is actually performed, run smoke checks derived from `docs/09-test-plan.md`. These checks have **not** been executed in this document.

| Check Area | Verification |
|---|---|
| URLs | Frontend and backend each resolve on their own Vercel-provided HTTPS URL. |
| Frontend load | Public pages load; no CORS, 404, or 504 errors. |
| API base URL | Frontend calls the backend public HTTPS URL, not localhost or a shared-domain assumption. |
| Public data | Categories/packages/details load from MongoDB via backend queries. |
| Auth | Registration, email/password login, Google auth, session refresh, and logout work with deployed origins. |
| JWT/RBAC | Protected APIs reject missing/invalid tokens; roles come from MongoDB; role-specific dashboards load. |
| Ownership | Cross-customer and cross-manager access is denied by direct API calls. |
| Booking flow | Booking creation stores immutable total; manager decision and progress transitions work. |
| Payment | Stripe Test Mode initiation, server-side verification, failed retry, and duplicate-event idempotency work. |
| Webhook | Signature verification succeeds with the deployed raw-body handling path. |
| AI | Chat works through backend only; no key exposure; safe failure state appears on upstream error. |
| Notifications/reviews | Customer-only notification access and completed-booking review eligibility work. |
| Dashboards | Customer, Manager, and Admin dashboards show correctly scoped aggregation results. |
| Refresh behavior | Authorized private routes survive refresh; unauthenticated routes enter login/access flow. |
| Secrets | No secret appears in client bundles, API responses, logs, or error messages. |

## 11. Rollback and Operational Notes

- Use Vercel's per-project deployment history to promote a previous frontend or backend deployment when needed.
- Roll back environment-variable changes carefully; a code rollback does not revert database changes.
- Never roll back MongoDB by destructive recreation unless a verified backup/restore procedure is approved.
- Preserve payment attempts and audit history during operational fixes.
- Do not apply unconfirmed refunds, confirmed-booking cancellations, quotation negotiation, or package visibility policies during hotfixes.
- Record deployment URL, commit, environment values category, and smoke-check results for each release.
- Custom domains may be added later as an optional operational decision; they are not required for MVP.

## 12. Pending Decisions and Configuration Items

| Item | Status | Deployment Impact |
|---|---|---|
| GitHub repository creation | Not done | Git initialization and push are future steps. |
| Vercel account and two Projects | Not created | Root Directory settings and URLs cannot be known yet. |
| Exact package manager, build commands, output directories | PENDING | Must be verified from actual `Client/` and `Server/` package structure/lockfile. |
| Express entry point/export for Vercel Functions | PENDING | Must follow current official Vercel Express guidance. |
| MongoDB provider, URI, and database configuration | PENDING | Hosted database not provisioned. |
| Better Auth exact route names, token mechanism, trusted-origin names, JWKS config | PENDING version-dependent | Must be verified against installed Better Auth version. |
| Stripe initiation descriptor, exact webhook event types, identifier wire names | PENDING | Deployment must match implemented contract. |
| Gemini model/config and timeout behavior | PENDING | Function-limit behavior must be verified. |
| Function duration, payload, memory, and bundle limits | PENDING plan-dependent | Must be checked against selected Vercel plan. |
| Rate-limit values, pagination defaults/maxima | PENDING | Configuration categories exist; numeric policy unresolved. |
| Initial Admin bootstrap mechanism | PENDING | Must be secure and controlled; no credentials invented. |
| Backup retention and migration tooling | PENDING | Recovery strategy must be verified before reliance. |
| Browser matrix and precise performance targets | PENDING | Verification scope remains basic for MVP. |
| SRS 8.1, 8.2, 8.3, 8.5, 8.6, 8.7, 8.9, 8.10, 8.11 | PENDING | No unapproved deployment behavior or policy is introduced. |
| Custom domain | Optional / out of MVP | Vercel-provided URLs are sufficient. |

## 13. Deployment Guide Checklist

- [x] One GitHub monorepo decision documented.
- [x] Two separate Vercel Projects connected to the same repository documented.
- [x] Root Directory `Client/` and `Server/` documented.
- [x] Separate Vercel-provided URLs documented; no shared-domain assumption.
- [x] No custom domain required.
- [x] Express-on-Vercel function considerations and PENDING checks documented.
- [x] Client and Server environment categories separated.
- [x] Secret exposure prevention documented.
- [x] MongoDB preparation, indexes, Admin provisioning, seeding, backup, and migration considerations documented.
- [x] Auth/security deployment requirements documented.
- [x] Future smoke checks documented without claiming execution.
- [x] Pending decisions preserved.
