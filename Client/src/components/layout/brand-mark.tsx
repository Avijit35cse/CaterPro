import Link from "next/link";

export function BrandMark() {
  return (
    <Link href="/" className="group inline-flex items-center gap-3" aria-label="CaterPro home">
      <span
        className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-sm font-bold tracking-[0.18em] text-white shadow-[0_8px_18px_rgba(31,90,67,0.18)]"
        aria-hidden="true"
      >
        CP
      </span>
      <span className="leading-none">
        <span className="block font-serif text-[1.45rem] tracking-[-0.02em] text-ink">
          CaterPro
        </span>
        <span className="mt-1 block text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-ink-muted">
          Catering Marketplace
        </span>
      </span>
    </Link>
  );
}