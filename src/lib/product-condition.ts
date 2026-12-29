// Wire values accepted by the API's EProductCondition for listings and requests.
export const PRODUCT_CONDITIONS = [
  "brand_new",
  "fairly_used",
  "local_used",
  "foreign_used",
  "refurbished",
] as const;

export type ProductCondition = (typeof PRODUCT_CONDITIONS)[number];

// Keep legacy values such as "used" readable without offering them on new listings.
export function conditionLabel(value?: string | null) {
  return (value ?? "")
    .trim()
    .replace(/[_\s]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const CONDITION_OPTIONS = PRODUCT_CONDITIONS.map((value) => ({
  value,
  label: conditionLabel(value),
}));
