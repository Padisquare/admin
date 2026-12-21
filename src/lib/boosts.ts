import { BoostStatus, PlacementStatus } from "@/types/boost.type";

export const formatCredits = (amount?: number) =>
  amount === undefined || amount === null
    ? "—"
    : `${amount.toLocaleString("en-NG", { maximumFractionDigits: 2 })} credits`;

export const BOOST_STATUS_LABELS: Record<BoostStatus, string> = {
  active: "Active",
  completed: "Completed",
  cancelled: "Ended early",
};

export const BOOST_STATUS_STYLES: Record<BoostStatus, string> = {
  active: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-700",
};

export const PLACEMENT_STATUS_LABELS: Record<PlacementStatus, string> = {
  scheduled: "Scheduled",
  awaiting_funding: "Waiting for ad funding",
  active: "Running",
  stopping: "Stopping (settling spend)",
  completed: "Completed",
  cancelled: "Ended early",
};

export const PLACEMENT_STATUS_STYLES: Record<PlacementStatus, string> = {
  scheduled: "bg-indigo-100 text-indigo-800",
  awaiting_funding: "bg-amber-100 text-amber-800",
  active: "bg-blue-100 text-blue-800",
  stopping: "bg-orange-100 text-orange-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-700",
};

export const BOOST_FILTERS: { value: BoostStatus | "all"; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Ended early" },
  { value: "all", label: "All" },
];

/** A Meta placement waiting for funding is refunded after this. */
export const FUNDING_WAIT_HOURS = 72;

export const hoursSince = (iso?: string | null) =>
  iso ? Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000) : 0;

export const WALLET_KIND_LABELS: Record<string, string> = {
  top_up: "Top-up",
  boost_hold: "Boost paid",
  boost_release: "Credits returned",
  boost_spend: "Ad delivery",
  overshoot: "Absorbed by PadiSquare",
  adjustment: "Adjustment",
};
