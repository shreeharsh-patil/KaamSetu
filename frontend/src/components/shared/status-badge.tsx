import { Badge, type BadgeProps } from "@/components/ui/badge";

export type JobStatus =
  | "DRAFT"
  | "OPEN"
  | "MATCHING"
  | "OFFERED"
  | "ACCEPTED"
  | "EN_ROUTE"
  | "ARRIVED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED"
  | "EXPIRED";

const statusConfig: Record<JobStatus, { label: string; variant: BadgeProps["variant"] }> = {
  DRAFT: { label: "Draft", variant: "secondary" },
  OPEN: { label: "Looking", variant: "info" },
  MATCHING: { label: "Looking", variant: "info" },
  OFFERED: { label: "Waiting for reply", variant: "warning" },
  ACCEPTED: { label: "Booked", variant: "default" },
  EN_ROUTE: { label: "On the way", variant: "info" },
  ARRIVED: { label: "Arrived", variant: "info" },
  IN_PROGRESS: { label: "Working", variant: "warning" },
  COMPLETED: { label: "Done", variant: "success" },
  CANCELLED: { label: "Cancelled", variant: "secondary" },
  DISPUTED: { label: "Under review", variant: "destructive" },
  EXPIRED: { label: "No one free", variant: "secondary" },
};

export interface StatusBadgeProps {
  status: JobStatus | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = statusConfig[status.toUpperCase() as JobStatus] ?? { label: status, variant: "outline" as const };

  return (
    <Badge variant={cfg.variant} className={className}>
      {cfg.label}
    </Badge>
  );
}
