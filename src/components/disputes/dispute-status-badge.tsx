import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { DISPUTE_STATUS_LABELS, DISPUTE_STATUS_STYLES } from "@/lib/disputes";
import { DisputeStatus } from "@/types/dispute.type";

const DisputeStatusBadge = ({ status }: { status: DisputeStatus }) => (
  <Badge
    variant="outline"
    className={cn("border-transparent", DISPUTE_STATUS_STYLES[status])}
  >
    {DISPUTE_STATUS_LABELS[status] ?? status}
  </Badge>
);

export default DisputeStatusBadge;
