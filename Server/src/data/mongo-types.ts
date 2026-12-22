import type {
  Collection,
  Document,
  Filter,
  FindOptions,
  OptionalUnlessRequiredId,
  Sort,
  SortDirection,
  UpdateFilter,
  WithId,
} from "mongodb";

/**
 * Uses the official driver's `Document` constraint rather than a custom
 * `Record<string, unknown>` constraint. Ordinary interfaces without a string
 * index signature are assignable to `Document`, keeping `Collection<TSchema>`
 * compatible with normal domain document interfaces. No project-authored
 * unsafe cast is introduced.
 */
export type MongoDocumentSchema = Document;

/** Typed handle to an approved CaterPro collection. No CRUD behavior is added. */
export type MongoCollection<TSchema extends MongoDocumentSchema> = Collection<TSchema>;

/** Alias for the official driver filter type. */
export type MongoFilter<TSchema> = Filter<TSchema>;

/** Alias for the official driver update-document type. */
export type MongoUpdate<TSchema> = UpdateFilter<TSchema>;

/** Shape accepted by insert operations before the driver adds `_id`. */
export type MongoInsertDocument<TSchema> = OptionalUnlessRequiredId<TSchema>;

/** Shape returned by the driver with `_id` present. */
export type MongoStoredDocument<TSchema> = WithId<TSchema>;

/** Official driver sort and sort-direction types. */
export type MongoSort = Sort;
export type MongoSortDirection = SortDirection;

/**
 * Canonical numeric sort directions for project-authored queries. The driver
 * also accepts string directions and `$meta`, but application code should use
 * these explicit values unless a documented query requires otherwise.
 */
export type MongoCanonicalSortDirection = 1 | -1;

/** Top-level schema fields that may be used in a typed sort. */
export type MongoSortField<TSchema> = Extract<keyof TSchema, string>;

/**
 * A schema-aware sort specification. Nested paths are intentionally not
 * guessed here; repository code may use the official `MongoSort` alias when a
 * documented compound or dotted-path sort is required.
 */
export type MongoTypedSort<TSchema> =
  | Readonly<Partial<Record<MongoSortField<TSchema>, MongoCanonicalSortDirection>>>
  | ReadonlyArray<readonly [MongoSortField<TSchema>, MongoCanonicalSortDirection]>;

/**
 * Projection keys are constrained to `0`/`1`. The string index signature also
 * permits approved dotted paths while keeping projection values safe.
 */
export type MongoProjection<TSchema> = {
  readonly [K in Extract<keyof TSchema, string>]?: 0 | 1;
} & Readonly<Record<string, 0 | 1 | undefined>>;

/**
 * Find options with a typed projection. Sort remains the official driver type
 * so documented nested sorts are not blocked by this shared helper.
 */
export type MongoFindOptions<TSchema> = Omit<FindOptions, "projection"> & {
  readonly projection?: MongoProjection<TSchema>;
};
