type Tone = "neutral" | "success" | "warning" | "danger" | "info";

const TONE_STYLES: Record<Tone, string> = {
  neutral: "border-line bg-[#f4eee6] text-ink",
  success: "border-[#b9d8c4] bg-[#e9f4ec] text-[#1c5b3d]",
  warning: "border-[#e7cfa8] bg-[#fbf1df] text-[#7c4f1d]",
  danger: "border-[#e3b9b2] bg-[#fbeeeb] text-[#963c31]",
  info: "border-[#c5d9e6] bg-[#ecf4f9] text-[#27536d]",
};

export function statusTone(label: string): Tone {
  if (label.includes("Completed") || label === "Confirmed" || label === "Paid") {
    return "success";
  }
  if (label === "Pending" || label.includes("Awaiting") || label === "In Progress") {
    return "warning";
  }
  if (label === "Rejected" || label === "Cancelled" || label === "Failed") {
    return "danger";
  }
  if (label === "Preparation" || label === "Not Started" || label === "Refunded") {
    return "info";
  }
  return "neutral";
}

type StatusBadgeProps = {
  label: string;
  tone?: Tone;
};

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${TONE_STYLES[tone ?? statusTone(label)]}`}
    >
      {label}
    </span>
  );
}
