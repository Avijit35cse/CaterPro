# ADR-001: Use the Official MongoDB Node.js Driver with Better Auth's MongoDB Adapter

## Document Control

| Field | Value |
|---|---|
| Project | CaterPro - Catering Service Management Platform |
| Status | Accepted |
| Date | 2026-12-21 |
| Scope | Application database access in the Express backend and Better Auth persistence |
| Related Documents | `docs/05-system-architecture.md`, `docs/06-database-design.md` |

## Context

- `docs/05-system-architecture.md` confirms MongoDB as the application database (Section 3.1) and defines a modular Express monolith in which backend services own all business-rule enforcement (Section 6). Its data-access principles require the backend to be the source of truth for immutable booking snapshots, payment-attempt history, notification read/unread state, and review uniqueness (Section 7.1).
- `docs/06-database-design.md` defines eight CaterPro application collections: `users`, `managerAccessRequests`, `categories`, `packages`, `bookings`, `paymentAttempts`, `reviews`, and `notifications`. It treats Better Auth adapter/plugin identity, session, account, verification, and JWT/JWKS-related records as **Better Auth-managed**, with exact names and fields left version-dependent (Section 3.1).
- The design depends on MongoDB-specific behavior already documented in `docs/06-database-design.md`: embedded documents and arrays, ObjectId references, `Decimal128` money, unique/partial/sparse/text indexes, backend aggregation pipelines, immutable booking snapshots, conditional success transitions for payment idempotency, and ownership-scoped queries (Sections 5, 8, 9, and 11).
- Better Auth owns primary sessions and authentication flows and persists its own records in the MongoDB database; Express verifies JWTs against Better Auth JWKS and loads the current application role from MongoDB (Architecture Sections 8 and 12; Database Design Section 11).
- The backend must therefore select one application-level database access approach. This ADR records that selection only.

## Decision

1. The Express backend SHALL use the official MongoDB Node.js driver (`mongodb`) for all access to the eight CaterPro application collections listed in `docs/06-database-design.md`. Application code SHALL NOT define Mongoose schemas or models for those collections.
2. Better Auth SHALL use its official MongoDB adapter with the **same MongoDB database connection** used for application data, following the documentation for the installed Better Auth version. Adapter options, collection names, field names, and JWT/JWKS configuration are version-dependent and are deliberately not specified by this ADR.
3. Driver access SHALL stay behind the backend repository/data-access layer (`routes -> controllers -> services -> repositories/data-access`, Architecture Section 6.2). Business rules, validation, authorization, and ownership checks remain in Express middleware and services, not in a schema or ODM layer (Architecture Sections 6-8; Database Design Section 11).
4. This ADR is documentation-only: it does not add dependencies, change package files, change application code, or alter existing documentation or collection designs.

## Alternatives Considered

### Mongoose (not selected)

Mongoose provides declarative schemas, casting/validation middleware, and `populate()`-style relation loading. It was not selected because:

- A Mongoose schema layer would duplicate and could drift from the document model already specified in `docs/06-database-design.md`, including BSON types, embedded snapshots, status values, and index definitions.
- Backend-authoritative validation is explicitly assigned to Express services (Architecture Sections 6 and 7.1; Database Design Section 11). An ODM validation layer would introduce a second, potentially inconsistent source of truth for the same invariants.
- The required MongoDB features - embedded arrays, ObjectId references, `Decimal128`, unique/partial/sparse/text indexes, aggregations, and atomic conditional updates - are directly available through the official driver and are already described in Database Design Sections 5, 8, and 9.
- Booking snapshots denormalize historical package, menu, price, and business data, so automatic relation population is not needed for the main workflows; `$lookup` is used only where current referenced data is actually required (Database Design Section 9.1).
- Better Auth's official adapter is the selected persistence mechanism for auth records; adding an ODM model layer for application collections does not simplify that integration.

Mongoose may be reconsidered in a future ADR if ODM-specific capabilities become necessary; this decision is not a permanent prohibition.

### Separate connection or database for Better Auth (not selected)

A distinct connection or database for auth records was not selected because Database Design Section 13 (item 9) assumes a single logical MongoDB database model for application data, and this decision explicitly requires the adapter to use the same connection. Environment separation for development, test, and production (Architecture Section 14.2; Database Design Section 11) remains a deployment recommendation and is not a split between auth and application data.

## Consequences

### Positive

- One persistence model and one connection configuration for application data and Better Auth-managed records, consistent with the single-database assumption in `docs/06-database-design.md`.
- Direct control over the exact BSON types, indexes, projections, aggregation pipelines, and atomic updates specified in the database design.
- A clear ownership boundary: Better Auth-managed records remain with the adapter, while CaterPro application collections remain in the repository layer (Database Design Section 3.1).
- A smaller dependency surface and no duplicated schema definitions.

### Negative / Trade-offs

- ODM conveniences are unavailable: typed document mapping, input validation, and relation loading must be implemented explicitly in the backend if needed.
- Index creation and verification become an explicit implementation responsibility. The indexes in Database Design Section 8 must be created and checked, including unique email, unique `internalTransactionId`, the partial unique `Paid` attempt per booking, unique `bookingId` for reviews, sparse unique `stripeIdentifier` where applicable, text indexes, and ownership-filter indexes.
- `ObjectId`, `Decimal128`, and `Date` values must be mapped to JSON-safe response DTOs; raw BSON must not be exposed to API clients.
- The lifecycle of the shared connection and the adapter must be coordinated during startup and shutdown according to the installed Better Auth version's documented setup; this ADR does not define that API.
- Contributors must not assume Mongoose-style models exist; repository conventions need to be made explicit during implementation.

## Integration Considerations

1. **Connection and configuration:** Use the server's MongoDB configuration (Architecture Section 13.2 names `MONGODB_URI`), never commit credentials, and keep development/test/production databases separate (Architecture Section 14.2; Database Design Section 11). The same MongoDB database connection is used by application data access and by the Better Auth adapter.
2. **Better Auth adapter:** Configure the official MongoDB adapter for the **installed** Better Auth version according to that version's documentation. Application code SHALL NOT redefine or manually manage Better Auth's identity, session, account, verification, or JWT/JWKS-related records; exact collection names, field names, and adapter options remain version-dependent (Database Design Sections 3.1 and 13).
3. **Authentication vs authorization boundary:** Better Auth continues to own primary sessions and auth flows. Express verifies bearer JWTs via Better Auth JWKS and loads the current role from MongoDB through the driver; JWT role claims are not the sole authorization source, and the Bearer plugin is not a substitute for JWT verification (Architecture Section 8; Database Design Section 11).
4. **Data-access layering:** Repositories wrap driver collection operations and map documents to domain types. Services enforce the confirmed rules: immutable pricing/package snapshots, backend-calculated totals, pending-only customer cancellation, manager accept/reject, event-progress transitions, payment eligibility with mandatory server-side verification and idempotency, one review per booking, the five confirmed notification events, and role/ownership scoping (Architecture Sections 6.3 and 7.1; Database Design Sections 6 and 11).
5. **Indexes and integrity:** Create and verify the documented indexes using driver index management. Indexes support queries but do not replace authorization checks. Use driver-supported conditional updates and, where the deployment supports them, transactions for the single-verified-success payment rule and duplicate suppression; the exact mechanism is validated during implementation (Database Design Sections 6.6, 8, and 11).
6. **BSON/JSON boundary:** Store money as `Decimal128`, counts and ratings as `Int32`, timestamps as UTC `Date` values, and references as `ObjectId` with embedded documents/arrays as modeled in Database Design Section 5. Convert to JSON-safe DTOs before sending responses.
7. **Implementation scope:** No dependency is added by this ADR. Adding the `mongodb` package and the adapter package for the installed Better Auth version is a separate implementation step governed by the package files.
8. **PENDING decisions preserved:** Exact Better Auth adapter options and managed-record names/fields, JWT/JWKS configuration, Stripe identifier field naming and verification response shape (SRS 8.10), package visibility/availability (SRS 8.11), refund workflow (SRS 8.6), and other unresolved SRS items remain PENDING and are not decided here.

## References

- `docs/05-system-architecture.md`: Sections 3.1, 6, 7, 8, 11, 12, 13.2, 14.2
- `docs/06-database-design.md`: Sections 3.1, 5, 6, 8, 9, 11, 13
