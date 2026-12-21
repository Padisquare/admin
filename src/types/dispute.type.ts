import { ApiResponse, OrderParty, OrderType } from "./order.type";

export type DisputeStatus = "awaiting_support" | "awaiting_response" | "resolved";

/** `open` is everything that is not resolved. */
export type DisputeStatusFilter = "open" | DisputeStatus;

export type DisputeReason =
  | "not_received"
  | "wrong_item"
  | "damaged"
  | "not_as_described"
  | "other";

export type DisputeOutcome = "refund_buyer" | "release_to_seller";

export type DisputeSender = "buyer" | "seller" | "support";

export type DisputeAdmin = { id: string; name: string };

export type DisputeMessage = {
  _id: string;
  sender: DisputeSender;
  /** Which admin wrote a support message. */
  admin?: DisputeAdmin;
  body: string;
  attachments: string[];
  createdAt: string;
};

export type DisputeResolution = {
  outcome: DisputeOutcome;
  note: string;
  resolvedAt: string;
  admin?: DisputeAdmin;
};

export type DisputeOrderSummary = Pick<
  OrderType,
  | "_id"
  | "status"
  | "escrowStatus"
  | "fulfilmentMethod"
  | "subtotal"
  | "deliveryFee"
  | "buyerProtectionFee"
  | "total"
> & {
  items: { name: string; quantity: number; unitPrice: number; packshot?: string }[];
};

/** A dispute as it appears in the list — no thread. `order` is null only if the order no longer exists. */
export type DisputeSummary = {
  _id: string;
  order: DisputeOrderSummary | null;
  buyer: OrderParty;
  seller: OrderParty;
  reason: DisputeReason;
  status: DisputeStatus;
  resolution: DisputeResolution | null;
  lastMessage: DisputeMessage | null;
  /** Messages from the buyer and seller since any admin last opened the thread. */
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
};

/** One dispute with its thread and the full order. */
export type DisputeDetail = Omit<DisputeSummary, "order"> & {
  order: (OrderType & { items?: DisputeOrderSummary["items"] }) | null;
  messages: DisputeMessage[];
};

export type DisputeFilters = {
  page?: number;
  limit?: number;
  search?: string;
  status?: DisputeStatusFilter;
};

export type DisputesPage = {
  items: DisputeSummary[];
  total: number;
  page: number;
  pages: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type DisputesResponse = ApiResponse<DisputesPage>;
export type DisputeResponse = ApiResponse<DisputeDetail>;

export type SendDisputeMessagePayload = { disputeId: string; body: string };

export type ResolveDisputePayload = {
  disputeId: string;
  outcome: DisputeOutcome;
  note: string;
};
