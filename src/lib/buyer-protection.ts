import { BuyerProtectionPricing } from "@/types/settings.type";

// Mirrors the backend's calculateBuyerProtectionFee
// (backend/src/modules/platform-settings/utils/buyer-protection-fee.util.ts).
// Only used here to preview a schedule while editing it — the backend is what
// actually charges orders.
//
// The fee is the higher of the tiered amount and the minimum fee, capped.
// Computed in kobo × basis points so the arithmetic stays in whole numbers.
const UNITS_PER_NAIRA = 1_000_000;
const toKobo = (amount: number) => Math.round(amount * 100);
const toBasisPoints = (percent: number) => Math.round(percent * 100);

function tieredFee(amountKobo: number, pricing: BuyerProtectionPricing) {
  let lowerKobo = 0;
  let units = 0;

  for (const tier of pricing.tiers) {
    const upperKobo = tier.upTo === null ? Infinity : toKobo(tier.upTo);
    const portionKobo = Math.min(amountKobo, upperKobo) - lowerKobo;
    if (portionKobo <= 0) break;

    units += portionKobo * toBasisPoints(tier.rate);
    lowerKobo = upperKobo;
  }

  return Math.round(units / UNITS_PER_NAIRA);
}

// The processor's cut on the amount, plus the margin, rounded up to the step.
function minimumFee(amountKobo: number, pricing: BuyerProtectionPricing) {
  const { processing, minMargin, roundTo } = pricing;
  const processingUnits = Math.min(
    toKobo(processing.maxFee) * 10_000,
    amountKobo * toBasisPoints(processing.rate) +
      toKobo(processing.flatFee) * 10_000,
  );
  const units = processingUnits + toKobo(minMargin) * 10_000;
  const step = Math.max(1, Math.round(roundTo));

  return Math.ceil(units / (step * UNITS_PER_NAIRA)) * step;
}

export function calculateBuyerProtectionFee(
  amount: number,
  pricing: BuyerProtectionPricing,
): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;

  const amountKobo = toKobo(amount);
  const fee = Math.max(
    tieredFee(amountKobo, pricing),
    minimumFee(amountKobo, pricing),
  );
  return Math.min(pricing.maxFee, fee);
}

// The smallest fee the schedule can produce.
export const smallestBuyerProtectionFee = (pricing: BuyerProtectionPricing) =>
  minimumFee(1, pricing);

// What the processor takes when the buyer pays `charge` Naira in one payment.
export function estimateProcessingFee(
  charge: number,
  pricing: BuyerProtectionPricing,
): number {
  if (!Number.isFinite(charge) || charge <= 0) return 0;
  const { rate, flatFee, maxFee } = pricing.processing;
  return Math.min(maxFee, Math.round(charge * rate + flatFee * 100) / 100);
}

const naira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

// ₦700,000 → "₦700k", ₦3,000,000 → "₦3M"; anything that isn't round stays in full.
const shortNaira = (amount: number) => {
  if (amount >= 1_000_000 && amount % 100_000 === 0) {
    return `₦${amount / 1_000_000}M`;
  }
  if (amount >= 1_000 && amount % 1_000 === 0) return `₦${amount / 1_000}k`;
  return naira(amount);
};

export type BuyerProtectionTierSummary = { range: string; fee: string };

// The schedule in words, one line per tier, e.g.
// "₦700k – ₦3M" → "₦17,500 + 1.5% on the amount above ₦700k".
export function describeBuyerProtectionPricing(
  pricing: BuyerProtectionPricing,
): BuyerProtectionTierSummary[] {
  let from = 0;
  let baseFee = 0;

  return pricing.tiers.map((tier, index) => {
    const isFirst = index === 0;
    const isLast = tier.upTo === null;

    const range = isFirst
      ? isLast
        ? "Any amount"
        : `Up to ${shortNaira(tier.upTo as number)}`
      : isLast
        ? `Above ${shortNaira(from)}`
        : `${shortNaira(from)} – ${shortNaira(tier.upTo as number)}`;

    const fee =
      (isFirst
        ? `${tier.rate}%`
        : `${naira(Math.round(baseFee))} + ${tier.rate}% on the amount above ${shortNaira(from)}`) +
      (isLast ? ` (capped at ${naira(pricing.maxFee)})` : "");

    if (tier.upTo !== null) {
      baseFee += ((tier.upTo - from) * tier.rate) / 100;
      from = tier.upTo;
    }

    return { range, fee };
  });
}

// The minimum fee in words, e.g.
// "Paystack's 1.5% + ₦100 (at most ₦2,000), plus ₦625, rounded up to the next ₦50".
export function describeMinimumFee(pricing: BuyerProtectionPricing): string {
  const { processing, minMargin, roundTo } = pricing;

  const cut = [
    processing.rate > 0 ? `${processing.rate}%` : null,
    processing.flatFee > 0 ? naira(processing.flatFee) : null,
  ]
    .filter(Boolean)
    .join(" + ");

  return [
    cut
      ? `Paystack's ${cut} (at most ${naira(processing.maxFee)})`
      : "No processing cost",
    `plus ${naira(minMargin)}`,
    roundTo > 1 ? `rounded up to the next ${naira(roundTo)}` : null,
  ]
    .filter(Boolean)
    .join(", ");
}
