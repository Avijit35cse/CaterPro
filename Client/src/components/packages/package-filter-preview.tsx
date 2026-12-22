import { DEMO_PACKAGE_CATEGORIES } from "@/lib/site-data";
import { SearchIcon } from "@/components/ui/icons";

export function PackageFilterPreview() {
  return (
    <section className="surface-card p-5 sm:p-6" aria-labelledby="filter-preview-title">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="filter-preview-title" className="text-base font-bold text-ink">
            Search and filters
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Search, category, price range, sorting, and pagination are planned
            backend query controls. They are disabled in this demo preview.
          </p>
        </div>
        <span className="demo-badge w-fit">Inactive preview</span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="demo-search" className="field-label">
            Search packages
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="demo-search"
              type="search"
              className="field-input pl-10"
              placeholder="Search term"
              disabled
            />
          </div>
        </div>

        <div>
          <label htmlFor="demo-category" className="field-label">
            Category
          </label>
          <select id="demo-category" className="field-input" disabled>
            <option>All categories</option>
            {DEMO_PACKAGE_CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="demo-min-price" className="field-label">
            Minimum price per person
          </label>
          <input
            id="demo-min-price"
            type="number"
            min={0}
            className="field-input"
            placeholder="BDT"
            disabled
          />
        </div>

        <div>
          <label htmlFor="demo-max-price" className="field-label">
            Maximum price per person
          </label>
          <input
            id="demo-max-price"
            type="number"
            min={0}
            className="field-input"
            placeholder="BDT"
            disabled
          />
        </div>

        <div>
          <label htmlFor="demo-sort" className="field-label">
            Sort by
          </label>
          <select id="demo-sort" className="field-input" disabled>
            <option>Default order</option>
            <option>Price per person: low to high</option>
            <option>Price per person: high to low</option>
          </select>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">
          No filters are applied. Authoritative filtering will run on the backend
          when the package API is connected.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-secondary" disabled>
            Clear filters
          </button>
          <span className="text-sm font-medium text-ink-muted">Page 1 of 1 (demo)</span>
          <button type="button" className="btn-secondary" disabled>
            Previous
          </button>
          <button type="button" className="btn-secondary" disabled>
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
