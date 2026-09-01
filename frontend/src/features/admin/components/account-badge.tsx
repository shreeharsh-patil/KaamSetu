import { Badge, type BadgeProps } from "@/components/ui/badge";
import { sentence } from "../format";

const VARIANT: Record<string, BadgeProps["variant"]> = {
  ACTIVE: "outline",
  SUSPENDED: "destructive",
  DELETED: "secondary",
  VERIFIED: "success",
  APPROVED: "success",
  PENDING: "warning",
  PENDING_VERIFICATION: "warning",
  REQUIRES_MORE_INFO: "info",
  REJECTED: "destructive",
  UNVERIFIED: "secondary",
  OPEN: "destructive",
  UNDER_REVIEW: "warning",
  RESOLVED: "success",
  INVESTIGATING: "info",
  DISMISSED: "secondary",
  AVAILABLE: "success",
  BUSY: "warning",
  OFFLINE: "secondary",
};

const LABEL: Record<string, string> = { REQUIRES_MORE_INFO: "Needs more", PENDING_VERIFICATION: "Unconfirmed" };

export function StateBadge({ value, label }: { value: string; label?: string }) {
  return <Badge variant={VARIANT[value] ?? "outline"}>{label ?? LABEL[value] ?? sentence(value)}</Badge>;
}
