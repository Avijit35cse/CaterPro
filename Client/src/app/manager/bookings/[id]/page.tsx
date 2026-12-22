import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardDemoNotice } from "@/components/dashboard/dashboard-demo-notice";
import { DataTable } from "@/components/dashboard/data-table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { CheckIcon } from "@/components/ui/icons";
import {
  DEMO_BOOKINGS,
  DEMO_PAYMENT_ATTEMPTS,
  getDemoBookingById,
  type DemoEventProgress,
} from "@/lib/dashboard-demo-data";
import { formatBdt } from "@/lib/format";

type ManagerBookingDetailProps = {
  params: Promise<{ id: string }>;
};

const NORMAL_PROGRESS: DemoEventProgress[] = [
  "Not Started",
  "Preparation",
  "In Progress",
  "Completed",
];

export function generateStaticParams() {
  return DEMO_BOOKINGS.map((booking) => ({ id: booking.id }));
}

export async function generateMetadata({ params }: ManagerBookingDetailProps): Promise<Metadata> {
  const { id } = await params;
  const booking = getDemoBookingById(id);
  return { title: booking ? `Manage booking ${booking.id} (Demo)` : "Booking not found" };
}

export default async function ManagerBookingDetailPage({ params }: ManagerBookingDetailProps) {
  const { id } = await params;
  const booking = getDemoBookingById(id);
  if (!booking) notFound();

  const attempts = DEMO_PAYMENT_ATTEMPTS.filter((attempt) => attempt.bookingId === booking.id);
  const isPending = booking.bookingStatus === "Pending";
  const isConfirmed = booking.bookingStatus === "Confirmed";
  const currentProgressIndex = NORMAL_PROGRESS.indexOf(booking.eventProgress);
  const nextProgress =
    isConfirmed && currentProgressIndex >= 0 && currentProgressIndex < NORMAL_PROGRESS.length - 1
      ? NORMAL_PROGRESS[currentProgressIndex + 1]
      : null;

  return (
    <div className="space-y-8">
      <DashboardDemoNotice role="manager" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-kicker">Booking details (demo)</p>
          <h1 className="mt-2 font-serif text-[clamp(1.75rem,4vw,2.5rem)] leading-tight text-ink">
            {booking.packageName}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Demo reference: {booking.id} · Customer: {booking.customerLabel}
          </p>
        </div>
        <Link href="/manager/bookings" className="btn-secondary w-fit">
          Back to bookings
        </Link>
      </div>

      <section className="surface-card p-6 sm:p-7" aria-labelledby="manager-state-title">
        <h2 id="manager-state-title" className="font-serif text-2xl text-ink">
          Booking and event state
        </h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Booking status
            </dt>
            <dd className="mt-2"><StatusBadge label={booking.bookingStatus} /></dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Event progress
            </dt>
            <dd className="mt-2"><StatusBadge label={booking.eventProgress} /></dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted">
              Booking payment outcome
            </dt>
            <dd className="mt-2"><StatusBadge label={booking.paymentOutcome} /></dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div className="space-y-6">
          <section className="surface-card p-6 sm:p-7" aria-labelledby="manager-event-title">
            <h2 id="manager-event-title" className="font-serif text-2xl text-ink">
              Customer and event details
            </h2>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-ink-muted">Customer</dt>
                <dd className="mt-1 font-semibold">{booking.customerLabel}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Catering manager</dt>
                <dd className="mt-1 font-semibold">{booking.managerLabel}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Event type</dt>
                <dd className="mt-1 font-semibold">{booking.eventType}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Event date</dt>
                <dd className="mt-1 font-semibold">{booking.eventDate}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Event location</dt>
                <dd className="mt-1">{booking.eventLocation}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Guest count</dt>
                <dd className="mt-1">{booking.guestCount} guests</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-ink-muted">Special requirements</dt>
                <dd className="mt-1">{booking.specialRequirements}</dd>
              </div>
            </dl>
          </section>

          <section className="surface-card p-6 sm:p-7" aria-labelledby="manager-menu-title">
            <h2 id="manager-menu-title" className="font-serif text-2xl text-ink">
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

          <section className="space-y-4" aria-labelledby="manager-attempts-title">
            <h2 id="manager-attempts-title" className="font-serif text-2xl text-ink">
              Payment attempt history
            </h2>
            <DataTable
              caption="Demo payment attempts — read-only for managers"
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
              Revenue Received counts verified successful attempts only. Managers cannot
              manually mark bookings or attempts as paid.
            </p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <section className="surface-card p-6 sm:p-7" aria-labelledby="manager-snapshot-title">
            <h2 id="manager-snapshot-title" className="font-serif text-2xl text-ink">
              Immutable booking snapshot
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
                <dt className="text-ink-muted">Calculated total</dt>
                <dd className="font-semibold">{formatBdt(booking.totalSnapshotAmount)}</dd>
              </div>
            </dl>
            <p className="field-hint mt-4">
              Read-only. No price negotiation, quotation, or per-booking override is available.
            </p>
          </section>

          {isPending && (
            <section className="surface-card p-6 sm:p-7" aria-labelledby="decision-title">
              <h2 id="decision-title" className="font-serif text-2xl text-ink">
                Pending decision preview
              </h2>
              <p className="mt-2 text-sm leading-7 text-ink-muted">
                Accept sets Booking Status = Confirmed and Event Progress = Not Started.
                Reject sets Booking Status = Rejected and Event Progress = Not Applicable.
                Ownership and Pending state are revalidated server-side.
              </p>
              <div className="mt-5 flex flex-col gap-3">
                <button type="button" className="btn-primary w-full" disabled>
                  Accept request (not connected)
                </button>
                <button type="button" className="btn-secondary w-full" disabled>
                  Reject request (not connected)
                </button>
              </div>
              <p className="field-hint">
                No decision is recorded and the booking amount cannot be changed.
              </p>
            </section>
          )}

          {isConfirmed && (
            <section className="surface-card p-6 sm:p-7" aria-labelledby="progress-title">
              <h2 id="progress-title" className="font-serif text-2xl text-ink">
                Event progress sequence
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Normal sequence only. Skipped, reverse, or exception transitions are not
                supported.
              </p>
              <ol className="mt-5 space-y-3">
                {NORMAL_PROGRESS.map((step, index) => {
                  const current = step === booking.eventProgress;
                  const done = currentProgressIndex > index;
                  return (
                    <li key={step} className="flex items-center gap-3 text-sm">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold ${
                          current
                            ? "border-brand bg-brand text-white"
                            : done
                              ? "border-[#b9d8c4] bg-[#e9f4ec] text-[#1c5b3d]"
                              : "border-line bg-[#faf4eb] text-ink-muted"
                        }`}
                      >
                        {done ? <CheckIcon className="h-3.5 w-3.5" /> : index + 1}
                      </span>
                      <span className={current ? "font-semibold text-ink" : "text-ink-muted"}>
                        {step}
                      </span>
                      {current && <StatusBadge label="Current" tone="info" />}
                    </li>
                  );
                })}
              </ol>
              {nextProgress ? (
                <div className="mt-6 space-y-3 border-t border-line pt-5">
                  <button type="button" className="btn-primary w-full" disabled>
                    {nextProgress === "Completed"
                      ? "Complete event (not connected)"
                      : `Advance to ${nextProgress} (not connected)`}
                  </button>
                  <p className="field-hint">
                    {nextProgress === "Completed"
                      ? "Completion is allowed only from In Progress; Booking Status remains Confirmed and enables customer payment eligibility. No manual paid action is available."
                      : "Only the immediate next step in the normal sequence is offered."}
                  </p>
                </div>
              ) : (
                <p className="status-note mt-6">
                  Event delivery is complete in this demo preview. Customer full payment
                  eligibility follows backend-verified processing rules.
                </p>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
