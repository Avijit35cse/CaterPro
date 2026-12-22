import type { ReactNode } from "react";

type PageHeaderProps = {
  kicker: string;
  title: string;
  lead: string;
  badge?: ReactNode;
};

export function PageHeader({ kicker, title, lead, badge }: PageHeaderProps) {
  return (
    <section className="border-b border-line bg-[linear-gradient(180deg,#f8f3ea_0%,#fbf7f1_100%)]">
      <div className="container-shell py-12 sm:py-16">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="section-kicker">{kicker}</p>
            <h1 className="section-title mt-4">{title}</h1>
            <p className="section-lead mt-4">{lead}</p>
          </div>
          {badge}
        </div>
      </div>
    </section>
  );
}
