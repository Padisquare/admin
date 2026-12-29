import { requestHandler } from "@/utils/requestHandler";
import {
  DisputeFilters,
  DisputeResponse,
  DisputesResponse,
  ResolveDisputePayload,
  SendDisputeMessagePayload,
} from "@/types/dispute.type";

export const fetchDisputes = async (filters: DisputeFilters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, String(value));
  });
  return (await requestHandler(
    "get",
    `/admin/disputes${params.toString() ? `?${params.toString()}` : ""}`,
  )) as DisputesResponse;
};

// Fetching a dispute also marks it read for support.
export const fetchDispute = async (disputeId: string) => {
  return (await requestHandler(
    "get",
    `/admin/disputes/${disputeId}`,
  )) as DisputeResponse;
};

export const sendDisputeMessageRequest = async ({
  disputeId,
  body,
}: SendDisputeMessagePayload) => {
  return (await requestHandler("post", `/admin/disputes/${disputeId}/messages`, {
    body,
  })) as DisputeResponse;
};

export const resolveDisputeRequest = async ({
  disputeId,
  outcome,
  note,
}: ResolveDisputePayload) => {
  return (await requestHandler("put", `/admin/disputes/${disputeId}/resolve`, {
    outcome,
    note,
  })) as DisputeResponse;
};
