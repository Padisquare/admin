import { ApiResponse } from "./order.type";
import { Paged } from "./boost.type";

export type DistributionChannel =
  | "google_merchant"
  | "meta_catalog"
  | "facebook_page"
  | "instagram"
  | "x";

export type RecordStatus =
  | "pending"
  | "synced"
  | "rejected"
  | "failed"
  | "removed";

export type ChannelRules = {
  requireVerifiedVendor: boolean;
  minImages: number;
  minPrice: number;
  maxPrice: number | null;
  minDescriptionLength: number;
  excludedCategoryIds: string[];
  allowedConditions: string[];
  maxStaleDays: number;
};

export type PostingSettings = {
  postsPerSlot: number;
  vendorCooldownDays: number;
  repostAfterDays: number;
  hashtags: string[];
  categoryHashtags: Record<string, string[]>;
  maxHashtags: number;
};

export type ChannelStatus = {
  channel: DistributionChannel;
  enabled: boolean;
  pausedUntil?: string | null;
  rules: ChannelRules;
  posting?: PostingSettings;
  ratePerMinute: number;
  concurrency: number;
  maxAttempts: number;
  health: { status: string; checkedAt?: string };
  counts: Record<RecordStatus, number>;
};

export type ChannelPatch = Partial<
  Pick<ChannelStatus, "enabled" | "ratePerMinute" | "concurrency" | "maxAttempts">
> & {
  rules?: Partial<ChannelRules>;
  posting?: Partial<PostingSettings>;
};

export type DistributionRecord = {
  _id: string;
  productId: string;
  vendorId: string;
  channel: DistributionChannel;
  desiredState: "present" | "absent";
  syncedState: "present" | "absent";
  status: RecordStatus;
  eligibility?: { eligible: boolean; reasons?: { code: string; message?: string }[] };
  lastSyncedAt?: string;
  lastError?: { class: string; code?: string; message?: string; at: string };
  updatedAt: string;
};

export type DistributionAttempt = {
  _id: string;
  channel: DistributionChannel;
  operation: string;
  outcome: string;
  errorClass?: string;
  errorCode?: string;
  message?: string;
  durationMs?: number;
  createdAt: string;
};

export type FailedJob = {
  jobId?: string;
  productId: string;
  attempts: number;
  failureReason?: string;
};

export type ChannelsResponse = ApiResponse<ChannelStatus[]>;
export type ProductHistoryResponse = ApiResponse<{
  records: DistributionRecord[];
  attempts: DistributionAttempt[];
}>;
export type FailedJobsResponse = ApiResponse<Paged<FailedJob>>;
