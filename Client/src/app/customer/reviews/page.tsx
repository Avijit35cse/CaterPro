import type { Metadata } from "next";
import Link from "next/link";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DashboardPageHeader } from "@/components/dashboard/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DEMO_BOOKINGS, DEMO_CUSTOMER_REVIEWS } from "@/lib/dashboard-demo-data";

export const metadata: Metadata = {
  title: "My Reviews",
  description: "Customer reviews and post-completion review form preview.",
};

export default function CustomerReviewsPage() {
  const completedBookings = DEMO_BOOKINGS.filter((booking) => booking.eventProgress === "Completed");
  const reviewedBookingIds = new Set(DEMO_CUSTOMER_REVIEWS.map((review) => review.bookingId));
  const eligibleWithoutReview = completedBookings.filter(
    (booking) => !reviewedBookingIds.has(booking.id),
  );

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="customer" />
      <DashboardPageHeader
        eyebrow="My reviews"
        title="Reviews for completed service."
        description="One rating-based review (1-5 stars, optional text) per own booking with Event Progress = Completed. Payment is not required before review submission."
      />

      <section aria-labelledby="existing-reviews-title" className="space-y-4">
        <h2 id="existing-reviews-title" className="font-serif text-2xl text-ink">
          Demo reviews ({DEMO_CUSTOMER_REVIEWS.length})
        </h2>
        {DEMO_CUSTOMER_REVIEWS.length === 0 ? (
          <EmptyState
            title="No demo reviews shown"
            description="Review records will appear here once the review API is connected."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {DEMO_CUSTOMER_REVIEWS.map((review) => (
              <article key={review.id} className="surface-card p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-ink">{review.packageName}</h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      Booking {review.bookingId} · {review.createdAt}
                    </p>
                  </div>
                  <StatusBadge label={`${review.rating} / 5 stars`} tone="info" />
                </div>
                <p className="mt-4 text-sm leading-7 text-ink-muted">{review.text}</p>
                <p className="field-hint">
                  Demo review record. Editing, deletion, moderation, visibility, and public
                  testimonial publication are PENDING.
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-start" aria-labelledby="review-form-title">
        <div className="surface-card p-6 sm:p-8">
          <h2 id="review-form-title" className="font-serif text-2xl text-ink">
            Submit a review (form preview)
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Inactive layout preview. Fields are disabled and no review is submitted.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="review-booking" className="field-label">
                Eligible completed booking
              </label>
              <select id="review-booking" className="field-input" disabled>
                {eligibleWithoutReview.length === 0 ? (
                  <option>No eligible unreviewed demo booking</option>
                ) : (
                  eligibleWithoutReview.map((booking) => (
                    <option key={booking.id}>{`${booking.packageName} (${booking.id})`}</option>
                  ))
                )}
              </select>
            </div>

            <fieldset disabled>
              <legend className="field-label">Rating (integer 1 to 5)</legend>
              <div className="flex flex-wrap gap-3">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <label key={rating} className="inline-flex items-center gap-2 text-sm text-ink-muted">
                    <input type="radio" name="demo-rating" value={rating} />
                    {rating}
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="review-text" className="field-label">
                Written review (optional)
              </label>
              <textarea
                id="review-text"
                rows={4}
                className="field-input"
                placeholder="Optional written feedback"
                disabled
              />
            </div>

            <button type="button" className="btn-primary" disabled>
              Submit review
            </button>
            <p className="field-hint">
              Backend validation will enforce ownership, Completed eligibility, integer rating
              1-5, and one review per booking.
            </p>
          </div>
        </div>

        <aside className="surface-card p-6">
          <h2 className="text-base font-bold text-ink">Eligibility summary</h2>
          <p className="mt-2 text-sm leading-7 text-ink-muted">
            {eligibleWithoutReview.length} completed demo booking(s) without a demo review.
            A review does not automatically become a public testimonial.
          </p>
          <Link
            href="/customer/bookings"
            className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline"
          >
            View booking details
          </Link>
        </aside>
      </section>
    </div>
  );
}
