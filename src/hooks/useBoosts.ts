"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchAdFunding,
  fetchAdminWallet,
  fetchAdminWalletTransactions,
  fetchBoost,
  fetchBoosts,
  recordAdFundingEntry,
  setWalletLimit,
} from "@/services/boost.service";
import { BoostFilters } from "@/types/boost.type";

type ApiError = { message?: string | string[] };
const errorText = (error: ApiError | undefined, fallback: string) =>
  (Array.isArray(error?.message) ? error?.message[0] : error?.message) ||
  fallback;

export const useBoosts = (filters: BoostFilters = {}) => {
  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["boosts", "list", filters],
    queryFn: () => fetchBoosts(filters),
  });
  const page = data?.entity;
  return {
    boosts: page?.items ?? [],
    pagination: {
      total: page?.total ?? 0,
      pages: page?.pages || 1,
      page: page?.page ?? 1,
      hasNextPage: page?.hasNextPage,
      hasPrevPage: page?.hasPrevPage,
    },
    isLoading,
    isFetching,
    error,
  };
};

export const useBoost = (boostId: string) =>
  useQuery({
    queryKey: ["boosts", "detail", boostId],
    queryFn: () => fetchBoost(boostId),
    enabled: !!boostId,
  });

export const useAdFunding = () =>
  useQuery({ queryKey: ["ad-funding"], queryFn: fetchAdFunding });

export const useRecordAdFunding = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: recordAdFundingEntry,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["ad-funding"] });
      toast.success("Recorded");
    },
    onError: (error: ApiError) =>
      toast.error(errorText(error, "Could not record the entry")),
  });
};

export const useAdminWallet = (userId: string) =>
  useQuery({
    queryKey: ["wallets", userId],
    queryFn: () => fetchAdminWallet(userId),
    enabled: !!userId,
  });

export const useAdminWalletTransactions = (userId: string, page: number) =>
  useQuery({
    queryKey: ["wallets", userId, "transactions", page],
    queryFn: () => fetchAdminWalletTransactions(userId, page),
    enabled: !!userId,
  });

export const useSetWalletLimit = (userId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (limit: number | null) => setWalletLimit(userId, limit),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallets", userId] });
      toast.success("Wallet limit updated");
    },
    onError: (error: ApiError) =>
      toast.error(errorText(error, "Could not update the limit")),
  });
};

export { errorText };
