import type { ReactNode } from "react";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  caption?: string;
  empty?: ReactNode;
};

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  empty,
}: DataTableProps<T>) {
  return (
    <div className="surface-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          {caption && (
            <caption className="border-b border-line bg-[#faf4eb] px-5 py-3 text-left text-xs font-semibold text-ink-muted">
              {caption}
            </caption>
          )}
          <thead>
            <tr className="border-b border-line bg-[#faf4eb]">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-5 py-3.5 text-xs font-bold uppercase tracking-[0.08em] text-ink-muted ${column.className ?? ""}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-8 text-center text-sm text-ink-muted">
                  {empty ?? "No demo rows are shown for this preview."}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={getRowKey(row)} className="border-b border-line/70 last:border-b-0">
                  {columns.map((column) => (
                    <td key={column.key} className={`px-5 py-4 align-top text-ink ${column.className ?? ""}`}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
