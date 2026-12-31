import type { Status } from "../utils/types.js";

const styles: Record<Status, { label: string; colour: string }> = {
  pending: { label: "Pending review", colour: "text-warning" },
  approved: { label: "Approved", colour: "text-success" },
  rejected: { label: "Rejected", colour: "text-error" },
};

// Approved is the normal state, so it's only shown when asked for.
export function StatusBadge({
  status,
  showApproved = false,
  className = "",
}: {
  status: Status;
  showApproved?: boolean;
  className?: string;
}) {
  if (status === "approved" && !showApproved) return null;

  const { label, colour } = styles[status];
  return (
    <span
      className={`badge border-current/40 bg-base-200/90 text-xs font-semibold ${colour} ${className}`}
    >
      {label}
    </span>
  );
}
