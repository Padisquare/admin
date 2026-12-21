export interface ApiResponse<T> {
  title: string;
  message: string;
  entity: T;
}

export type BuyerProtectionTier = {
  /** Upper bound of the tier in Naira; null on the last, open-ended tier. */
  upTo: number | null;
  /** Percentage charged on the part of the amount inside this tier (2.5 = 2.5%). */
  rate: number;
};

/** What the payment processor (Paystack) keeps from a charge. */
export type PaymentProcessingCost = {
  /** Percentage of the charge (1.5 = 1.5%). */
  rate: number;
  /** Flat amount added to the percentage, in Naira. */
  flatFee: number;
  /** Most the processor takes on one charge, in Naira. */
  maxFee: number;
};

/**
 * The Buyer Protection fee schedule — the fee a buyer pays on top of an
 * order's subtotal. The fee is the higher of the tiered amount and the minimum
 * fee (processing cost + minMargin, rounded up to roundTo), capped at maxFee.
 */
export type BuyerProtectionPricing = {
  tiers: BuyerProtectionTier[];
  maxFee: number;
  processing: PaymentProcessingCost;
  /** Least the fee must exceed the processor's cut by, in Naira. */
  minMargin: number;
  /** The minimum fee is rounded up to a multiple of this many Naira. */
  roundTo: number;
};

export type BuyerProtectionPricingSettings = BuyerProtectionPricing & {
  updatedAt?: string;
};

export type BuyerProtectionPricingResponse =
  ApiResponse<BuyerProtectionPricingSettings>;
