import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmationDialog } from "@/components/dashboard/confirmation-dialog";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CheckIcon } from "@/components/ui/icons";
import {
  DEMO_BOOKINGS,
  DEMO_CUSTOMER_REVIEWS,
  DEMO_PAYMENT_ATTEMPTS,
  getDemoBookingById,
} from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

type BookingDetailProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return DEMO_BOOKINGS.map((booking) => ({ id: booking.id }));
}

export async function generateMetadata({ params }: BookingDetailProps): Promise<Metadata> {
  const { id } = await params;
  const booking = getDemoBookingById(id);
  return {
    title: booking ? `Booking ${booking.id} (Demo)` : "Booking not found",
  };
}

export default async function CustomerBookingDetailPage({ params }: BookingDetailProps) {
  const { id } = await params;
  const booking = getDemoBookingById(id);
  if (!booking) notFound();

  const attempts = DEMO_PAYMENT_ATTEMPTS.filter((attempt) => attempt.bookingId === booking.id);
  const hasVerifiedPayment = booking.paymentOutcome === "Paid (verified demo)";
  const isPending = booking.bookingStatus === "Pending";
  const isEligibleForPayment =
    booking.bookingStatus === "Confirmed" &&
    booking.eventProgress === "Completed" &&
    !hasVerifiedPayment;
  const hasReview = DEMO_CUSTOMER_REVIEWS.some((review) => review.bookingId === booking.id);

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="customer" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-kicker">Booking details (demo)</p>
          <h1 className="mt-2 font-serif text-[clamp(1.75rem,4vw,2.5rem)] leading-tight text-ink">
            {booking.packageName}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Demo reference: {booking.id} · Created {booking.createdAt}
          </p>
        </div>
        <Link href="/customer/bookings" className="btn-secondary w-fit">
          Back to bookings
        </Link>
      </div>

      <section aria-labelledby="booking-state-title" className="surface-card p-6 sm:p-7">
        <h2 id="booking-state-title" className="font-serif text-2xl text-ink">
          Status and progress
        </h2>
        <p className="mt-2 text-sm text-ink-muted">
          Booking status, event progress, and payment outcome are independent fields.
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Booking status
            </dt>
            <dd className="mt-2">
              <StatusBadge label={booking.bookingStatus} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Event progress
            </dt>
            <dd className="mt-2">
              <StatusBadge label={booking.eventProgress} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Booking payment outcome
            </dt>
            <dd className="mt-2">
              <StatusBadge label={booking.paymentOutcome} />
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="space-y-6">
          <section className="surface-card p-6 sm:p-7" aria-labelledby="event-details-title">
            <h2 id="event-details-title" className="font-serif text-2xl text-ink">
              Event details
            </h2>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-ink-muted">Event type</dt>
                <dd className="mt-1 font-semibold text-ink">{booking.eventType}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Event date</dt>
                <dd className="mt-1 font-semibold text-ink">{booking.eventDate}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Event location</dt>
                <dd className="mt-1 font-semibold text-ink">{booking.eventLocation}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Expected guest count</dt>
                <dd className="mt-1 font-semibold text-ink">{booking.guestCount} guests</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-ink-muted">Special requirements</dt>
                <dd className="mt-1 text-ink">{booking.specialRequirements}</dd>
              </div>
            </dl>
          </section>

          <section className="surface-card p-6 sm:p-7" aria-labelledby="menu-details-title">
            <h2 id="menu-details-title" className="font-serif text-2xl text-ink">
              Demo package menu highlights
            </h2>
            <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              {booking.menuHighlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-4" aria-labelledby="attempts-title">
            <div>
              <h2 id="attempts-title" className="font-serif text-2xl text-ink">
                Payment attempt history
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Individual attempt statuses are separate from the booking payment outcome.
                Failed attempts remain visible in history.
              </p>
            </div>
            <DataTable
              caption="Demo payment attempts — no live transactions"
              getRowKey={(attempt) => attempt.id}
              rows={attempts}
              empty="No demo payment attempts are recorded for this booking."
              columns={[
                {
                  key: "id",
                  header: "Internal transaction ID",
                  render: (a) => <span className="font-mono text-xs">{a.internalTransactionId}</span>,
                },
                { key: "amount", header: "Amount", render: (a) => formatBdt(a.amount) },
                {
                  key: "status",
                  header: "Attempt status",
                  render: (a) => <StatusBadge label={a.attemptStatus} />,
                },
                { key: "stripe", header: "Stripe identifier", render: (a) => a.stripeIdentifier },
                { key: "date", header: "Created", render: (a) => a.createdAt },
              ]}
            />
            <p className="field-hint">
              Internal transaction ID is the backend source of truth; Stripe identifiers appear
              when returned by the backend. No client-side verification or manual paid action exists.
            </p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <section className="surface-card p-6 sm:p-7" aria-labelledby="pricing-title">
            <h2 id="pricing-title" className="font-serif text-2xl text-ink">
              Immutable price snapshot
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-4 border-b border-line pb-4">
                <dt className="text-ink-muted">Price per person at booking</dt>
                <dd className="font-semibold">{formatBdt(booking.priceSnapshotPerPerson)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-4">
                <dt className="text-ink-muted">Guest count at booking</dt>
                <dd className="font-semibold">{booking.guestCount}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Calculated total booking amount</dt>
                <dd className="font-semibold">{formatBdt(booking.totalSnapshotAmount)}</dd>
              </div>
            </dl>
            <p className="field-hint mt-5">
              Demo BDT values only. The backend calculates and stores this snapshot at booking
              creation; package price changes never alter existing bookings.
            </p>

            {isEligibleForPayment && (
              <div className="mt-6 space-y-3 border-t border-line pt-5">
                <p className="text-sm font-semibold text-ink">
                  Full payment eligibility preview
                </p>
                <p className="field-hint mt-0">
                  Booking Status = Confirmed, Event Progress = Completed, and no verified
                  successful payment. Full payment only; no partial or advance payment.
                </p>
                <button type="button" className="btn-primary w-full" disabled>
                  Payment not connected in demo
                </button>
              </div>
            )}

            {hasVerifiedPayment && (
              <p className="status-note mt-6">
                A backend-verified successful demo payment is recorded. No further payment
                attempts are allowed for this booking.
              </p>
            )}

            {isPending && (
              <div className="mt-6 space-y-3 border-t border-line pt-5">
                <p className="text-sm font-semibold text-ink">Pending request action preview</p>
                <p className="field-hint mt-0">
                  Only the owning customer may cancel while Booking Status = Pending. Confirmed
                  bookings cannot be cancelled by the customer in MVP.
                </p>
                <ConfirmationDialog
                  triggerLabel="Review cancellation"
                  title="Cancel this pending demo booking?"
                  description={`Demo booking ${booking.id} would move to Booking Status = Cancelled and Event Progress = Not Applicable if cancellation were connected.`}
                  confirmLabel="Confirm cancellation"
                  previewNote="No cancellation request is sent and no status changes are made. Backend ownership and Pending-state revalidation will be implemented separately."
                />
              </div>
            )}
          </section>

          <section className="surface-card p-6" aria-labelledby="review-eligibility-title">
            <h2 id="review-eligibility-title" className="text-base font-bold text-ink">
              Review eligibility
            </h2>
            <p className="mt-2 text-sm leading-7 text-ink-muted">
              {booking.eventProgress !== "Completed"
                ? "A review requires Event Progress = Completed on your own booking."
                : hasReview
                  ? "A demo review is already shown for this booking (one review per booking)."
                  : "This completed booking is eligible for one rating-based review. Payment is not required before reviewing."}
            </p>
            {booking.eventProgress === "Completed" && !hasReview && (
              <Link
                href="/customer/reviews"
                className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline"
              >
                Go to review preview
              </Link>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
