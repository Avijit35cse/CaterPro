import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";

export default function NotFound() {
  return (
    <main id="main-content">
      <PageHeader
        kicker="404"
        title="We couldn't find that page."
        lead="The page or demo package you requested is not available. You can return home or browse the sample package listings."
      />
      <section className="container-shell py-12">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/" className="btn-primary w-fit">
            Return home
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link href="/packages" className="btn-secondary w-fit">
            Browse packages
          </Link>
        </div>
      </section>
    </main>
  );
}
