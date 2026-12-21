import { requestHandler } from "@/utils/requestHandler";
import { query } from "./boost.service";
import {
  ChannelPatch,
  ChannelsResponse,
  DistributionChannel,
  FailedJobsResponse,
  ProductHistoryResponse,
} from "@/types/distribution.type";

export const fetchChannels = async () =>
  (await requestHandler("get", "/admin/distribution/channels")) as ChannelsResponse;

export const updateChannel = async ({
  channel,
  patch,
}: {
  channel: DistributionChannel;
  patch: ChannelPatch;
}) => await requestHandler("patch", `/admin/distribution/channels/${channel}`, patch);

export const resumeChannel = async (channel: DistributionChannel) =>
  await requestHandler("post", `/admin/distribution/channels/${channel}/resume`);

export const fetchFailedJobs = async (
  channel: DistributionChannel,
  page = 1,
  limit = 10,
) =>
  (await requestHandler(
    "get",
    `/admin/distribution/failed-jobs${query({ channel, page, limit })}`,
  )) as FailedJobsResponse;

export const retryFailedJob = async ({
  channel,
  jobId,
}: {
  channel: DistributionChannel;
  jobId: string;
}) =>
  await requestHandler(
    "post",
    `/admin/distribution/failed-jobs/${channel}/${encodeURIComponent(jobId)}/retry`,
  );

export const fetchProductHistory = async (productId: string) =>
  (await requestHandler(
    "get",
    `/admin/distribution/products/${productId}`,
  )) as ProductHistoryResponse;

export const replayProduct = async (productId: string) =>
  await requestHandler("post", `/admin/distribution/products/${productId}/replay`);
