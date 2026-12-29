import { ApiResponse } from "./order.type";

export type Paged<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type BoostStatus = "active" | "completed" | "cancelled";
export type BoostMode = "single" | "per_product" | "shared";
export type PlacementPlatform = "onsite" | "meta";
export type PlacementStatus =
  | "scheduled"
  | "awaiting_funding"
  | "active"
  /** Meta ads paused; waiting for Meta's late spend before settling. */
  | "stopping"
  | "completed"
  | "cancelled";

export type BoostStats = { impressions: number; clicks: number };

/** Amounts are credits (1 credit = ₦1). */
export type BoostPlacement = {
  platform: PlacementPlatform;
  label: string;
  status: PlacementStatus;
  allocated: number;
  delivered: number;
  returned: number;
  startsAt: string;
  endsAt: string;
  stats?: BoostStats;
  // Admin view only.
  endReason?: string;
  /** What PadiSquare absorbed above the budget. */
  overshoot?: number;
  external?: { adSetId?: string; creativeId?: string; adId?: string };
  awaitingSince?: string;
  lastSyncedAt?: string;
  /** When a vendor or the system stopped it early. */
  stoppedAt?: string;
};

export type Boost = {
  id: string;
  status: BoostStatus;
  mode: BoostMode;
  products: string[];
  days: number;
  amount: number;
  delivered: number;
  remaining: number;
  returned: number;
  placements: BoostPlacement[];
  stats: BoostStats;
  startsAt: string;
  endsAt: string;
  closedAt?: string;
  /** Ended early; set until Meta's late spend is settled and it closes. */
  endingAt?: string;
  createdAt: string;
  /** Admin detail only. */
  vendor?: string;
};

export type BoostFilters = {
  page?: number;
  limit?: number;
  status?: BoostStatus;
  vendor?: string;
};

export type BoostsResponse = ApiResponse<Paged<Boost>>;
export type BoostResponse = ApiResponse<Boost>;

// Ad funding: PadiSquare's money on the Meta ad account. Naira.
export type AdFundingEntryKind = "top_up" | "adjustment";

export type AdFundingSummary = {
  platform: string;
  funded: number;
  reserved: number;
  available: number;
  awaiting: {
    count: number;
    amount: number;
    oldestBoost: string | null;
    oldestSince: string | null;
  };
  recent: {
    kind: AdFundingEntryKind;
    amount: number;
    reference: string;
    note?: string;
    recordedBy: string;
    at: string;
  }[];
};

export type AdFundingResponse = ApiResponse<{ meta: AdFundingSummary }>;

export type AdFundingEntryPayload = {
  kind: AdFundingEntryKind;
  amount: number;
  reference: string;
  note?: string;
};

// A vendor's Ads Wallet, admin view. Credits unless the name ends in Minor.
export type AdminWallet = {
  balance: number;
  held: number;
  limit: number;
  minTopUp: number;
  maxTopUp: number;
  supportEmail?: string;
  derivedBalance: number;
  /** False means the stored balance and the transaction history disagree. */
  consistent: boolean;
  limitOverride: number | null;
};

export type WalletTransaction = {
  id: string;
  kind:
    | "top_up"
    | "boost_hold"
    | "boost_release"
    | "boost_spend"
    | "overshoot"
    | "adjustment";
  description?: string;
  boostId?: string;
  /** Kobo, signed: + into the wallet, − out of it. */
  amountMinor: number;
  createdAt: string;
};

export type AdminWalletResponse = ApiResponse<AdminWallet>;
export type WalletTransactionsResponse = ApiResponse<Paged<WalletTransaction>>;
