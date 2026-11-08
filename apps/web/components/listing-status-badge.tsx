import { Badge } from "@/components/ui/badge";

const STATUS: Record<
  string,
  {
    label: string;
    variant: "default" | "success" | "warning" | "danger" | "outline";
  }
> = {
  draft: { label: "Draft", variant: "outline" },
  pending_review: { label: "In review", variant: "warning" },
  active: { label: "Live", variant: "success" },
  rejected: { label: "Rejected", variant: "danger" },
  sold: { label: "Sold", variant: "default" },
  removed: { label: "Removed", variant: "outline" },
  expired: { label: "Expired", variant: "outline" },
};

export function ListingStatusBadge({ status }: { status: string }) {
  const entry = STATUS[status] ?? { label: status, variant: "outline" as const };
  return <Badge variant={entry.variant}>{entry.label}</Badge>;
}
