import { InfoIcon } from "@/components/ui/icons";

type DemoNoticeProps = {
  title?: string;
  children: React.ReactNode;
};

export function DemoNotice({
  title = "Demo preview data",
  children,
}: DemoNoticeProps) {
  return (
    <div className="status-note flex gap-3" role="note">
      <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
      <div>
        <p className="font-bold text-ink">{title}</p>
        <p className="mt-1">{children}</p>
      </div>
    </div>
  );
}
