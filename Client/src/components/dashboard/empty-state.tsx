import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="surface-card border-dashed p-8 text-center sm:p-10">
      <h3 className="font-serif text-xl text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-ink-muted">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
