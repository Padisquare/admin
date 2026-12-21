"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchChannels,
  fetchFailedJobs,
  fetchProductHistory,
  replayProduct,
  resumeChannel,
  retryFailedJob,
  updateChannel,
} from "@/services/distribution.service";
import { DistributionChannel } from "@/types/distribution.type";
import { errorText } from "./useBoosts";

export const useChannels = () =>
  useQuery({ queryKey: ["distribution", "channels"], queryFn: fetchChannels });

const useDistributionMutation = <T,>(
  mutationFn: (input: T) => Promise<unknown>,
  success: string,
  fallback: string,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["distribution"] });
      toast.success(success);
    },
    onError: (error: { message?: string | string[] }) =>
      toast.error(errorText(error, fallback)),
  });
};

export const useUpdateChannel = () =>
  useDistributionMutation(updateChannel, "Channel updated", "Could not update the channel");

export const useResumeChannel = () =>
  useDistributionMutation(resumeChannel, "Channel resumed", "Could not resume the channel");

export const useFailedJobs = (channel: DistributionChannel | "", page: number) =>
  useQuery({
    queryKey: ["distribution", "failed", channel, page],
    queryFn: () => fetchFailedJobs(channel as DistributionChannel, page),
    enabled: !!channel,
  });

export const useRetryJob = () =>
  useDistributionMutation(retryFailedJob, "Job queued for retry", "Could not retry the job");

export const useProductHistory = (productId: string) =>
  useQuery({
    queryKey: ["distribution", "product", productId],
    queryFn: () => fetchProductHistory(productId),
    enabled: /^[a-f0-9]{24}$/i.test(productId),
  });

export const useReplayProduct = () =>
  useDistributionMutation(replayProduct, "Replay queued", "Could not queue the replay");
