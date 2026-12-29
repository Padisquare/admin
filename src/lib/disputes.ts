import {
  DisputeOutcome,
  DisputeReason,
  DisputeStatus,
  DisputeStatusFilter,
} from "@/types/dispute.type";

export const DISPUTE_STATUS_LABELS: Record<DisputeStatus, string> = {
  awaiting_support: "Needs reply",
  awaiting_response: "Waiting on buyer/seller",
  resolved: "Resolved",
};

export const DISPUTE_STATUS_STYLES: Record<DisputeStatus, string> = {
  awaiting_support: "bg-amber-100 text-amber-800",
  awaiting_response: "bg-blue-100 text-blue-800",
  resolved: "bg-green-100 text-green-800",
};

export const DISPUTE_REASON_LABELS: Record<DisputeReason, string> = {
  not_received: "Not received",
  wrong_item: "Wrong item",
  damaged: "Damaged",
  not_as_described: "Not as described",
  other: "Other",
};

export const DISPUTE_OUTCOME_LABELS: Record<DisputeOutcome, string> = {
  refund_buyer: "Refunded to buyer",
  release_to_seller: "Released to seller",
};

// The queue support works from comes first.
export const DISPUTE_FILTERS: { value: DisputeStatusFilter | "all"; label: string }[] = [
  { value: "awaiting_support", label: "Needs reply" },
  { value: "awaiting_response", label: "Waiting on buyer/seller" },
  { value: "open", label: "All open" },
  { value: "resolved", label: "Resolved" },
  { value: "all", label: "All" },
];

export const DISPUTE_NOTE_MIN = 10;
export const DISPUTE_MESSAGE_MAX = 2000;
