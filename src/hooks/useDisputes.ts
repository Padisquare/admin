"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchDispute,
  fetchDisputes,
  resolveDisputeRequest,
  sendDisputeMessageRequest,
} from "@/services/dispute.service";
import {
  DisputeFilters,
  DisputeResponse,
  DisputesResponse,
} from "@/types/dispute.type";

export const useDisputes = (filters: DisputeFilters = {}) => {
  const { data, isLoading, isFetching, error } = useQuery<DisputesResponse>({
    queryKey: ["disputes", "list", filters],
    queryFn: () => fetchDisputes(filters),
  });

  const page = data?.entity;
  return {
    disputes: page?.items ?? [],
    pagination: {
      total: page?.total ?? 0,
      pages: page?.pages ?? 1,
      page: page?.page ?? 1,
      hasNextPage: page?.hasNextPage,
      hasPrevPage: page?.hasPrevPage,
    },
    isLoading,
    isFetching,
    error,
  };
};

export const useDispute = (disputeId: string) => {
  return useQuery<DisputeResponse>({
    queryKey: ["disputes", "detail", disputeId],
    queryFn: () => fetchDispute(disputeId),
    enabled: !!disputeId,
  });
};

// Both mutations return the updated dispute, so the thread is refreshed from
// the response; the lists (and the order, whose escrow a resolution changes) refetch.
const useDisputeMutation = <TPayload extends { disputeId: string }>(
  mutationFn: (payload: TPayload) => Promise<DisputeResponse>,
  fallbackError: string,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (response, { disputeId }) => {
      queryClient.setQueryData(["disputes", "detail", disputeId], response);
      queryClient.invalidateQueries({ queryKey: ["disputes", "list"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(response?.message);
    },
    onError: (error: { message?: string }) => {
      toast.error(error?.message || fallbackError);
    },
  });
};

export const useSendDisputeMessage = () =>
  useDisputeMutation(sendDisputeMessageRequest, "Failed to send message");

export const useResolveDispute = () =>
  useDisputeMutation(resolveDisputeRequest, "Failed to resolve dispute");
