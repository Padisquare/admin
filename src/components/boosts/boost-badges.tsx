import { Badge } from "@/components/ui/badge";
import {
  BOOST_STATUS_LABELS,
  BOOST_STATUS_STYLES,
  PLACEMENT_STATUS_LABELS,
  PLACEMENT_STATUS_STYLES,
} from "@/lib/boosts";
import { cn } from "@/lib/utils";
import { BoostStatus, PlacementStatus } from "@/types/boost.type";

export const BoostStatusBadge = ({ status }: { status: BoostStatus }) => (
  <Badge
    variant="outline"
    className={cn("border-transparent", BOOST_STATUS_STYLES[status])}
  >
    {BOOST_STATUS_LABELS[status] ?? status}
  </Badge>
);

export const PlacementStatusBadge = ({ status }: { status: PlacementStatus }) => (
  <Badge
    variant="outline"
    className={cn("border-transparent", PLACEMENT_STATUS_STYLES[status])}
  >
    {PLACEMENT_STATUS_LABELS[status] ?? status}
  </Badge>
);
