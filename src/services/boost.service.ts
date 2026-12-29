import type { ApiResponse } from "@/types/order.type";
import { requestHandler } from "@/utils/requestHandler";
import {
  AdFundingEntryPayload,
  AdFundingSummary,
  AdFundingResponse,
  AdminWalletResponse,
  BoostFilters,
  BoostResponse,
  BoostsResponse,
  WalletTransactionsResponse,
} from "@/types/boost.type";

const query = (params: Record<string, unknown>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      search.append(key, String(value));
  });
  const text = search.toString();
  return text ? `?${text}` : "";
};

export const fetchBoosts = async (filters: BoostFilters = {}) =>
  (await requestHandler("get", `/admin/boosts${query(filters)}`)) as BoostsResponse;

export const fetchBoost = async (boostId: string) =>
  (await requestHandler("get", `/admin/boosts/${boostId}`)) as BoostResponse;

export const fetchAdFunding = async () =>
  (await requestHandler("get", "/admin/ad-funding")) as AdFundingResponse;

export const recordAdFundingEntry = async (payload: AdFundingEntryPayload) =>
  (await requestHandler(
    "post",
    "/admin/ad-funding/meta/entries",
    payload,
  )) as ApiResponse<AdFundingSummary>;

export const fetchAdminWallet = async (userId: string) =>
  (await requestHandler("get", `/admin/wallets/${userId}`)) as AdminWalletResponse;

export const fetchAdminWalletTransactions = async (
  userId: string,
  page = 1,
  limit = 10,
) =>
  (await requestHandler(
    "get",
    `/admin/wallets/${userId}/transactions${query({ page, limit })}`,
  )) as WalletTransactionsResponse;

/** `limit` in naira; null restores the default cap. */
export const setWalletLimit = async (userId: string, limit: number | null) =>
  (await requestHandler("patch", `/admin/wallets/${userId}/limit`, {
    limit,
  })) as AdminWalletResponse;

export { query };
