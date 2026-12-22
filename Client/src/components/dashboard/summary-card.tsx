type SummaryCardProps = {
  label: string;
  value: string | number;
  hint?: string;
};

export function SummaryCard({ label, value, hint }: SummaryCardProps) {
  return (
    <article className="surface-card p-5 sm:p-6">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink-muted">
        {label}
      </p>
      <p className="mt-3 font-serif text-[1.9rem] leading-none tracking-[-0.02em] text-ink">
        {value}
      </p>
      {hint && <p className="mt-3 text-xs leading-6 text-ink-muted">{hint}</p>}
    </article>
  );
}
