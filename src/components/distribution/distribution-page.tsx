"use client";

import { useState } from "react";
import Link from "next/link";
import CustomLoader from "@/components/common/custom-loader";
import CustomPagination from "@/components/common/custom-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useChannels,
  useFailedJobs,
  useProductHistory,
  useReplayProduct,
  useResumeChannel,
  useRetryJob,
  useUpdateChannel,
} from "@/hooks/useDistribution";
import { humanize } from "@/lib/orders";
import { cn } from "@/lib/utils";
import {
  ChannelPatch,
  ChannelStatus,
  DistributionChannel,
} from "@/types/distribution.type";
import { formatDateDashTime } from "@/utils/formatDate";

export const CHANNEL_LABELS: Record<DistributionChannel, string> = {
  google_merchant: "Google Shopping",
  meta_catalog: "Meta catalog",
  facebook_page: "Facebook Page",
  instagram: "Instagram",
  x: "X",
};
const POSTING: DistributionChannel[] = ["facebook_page", "instagram", "x"];
const label = (c: DistributionChannel) => CHANNEL_LABELS[c] ?? c;
const isPaused = (c: ChannelStatus) =>
  !!c.pausedUntil && new Date(c.pausedUntil).getTime() > Date.now();

type Pending = { channel: DistributionChannel; title: string; body: string; patch: ChannelPatch };

const ConfirmDialog = ({
  pending,
  onClose,
}: {
  pending: Pending | null;
  onClose: () => void;
}) => {
  const update = useUpdateChannel();
  return (
    <Dialog open={!!pending} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{pending?.title}</DialogTitle>
          <DialogDescription>{pending?.body}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={update.isPending}
            onClick={() =>
              pending &&
              update.mutate(
                { channel: pending.channel, patch: pending.patch },
                { onSuccess: onClose },
              )
            }
          >
            {update.isPending ? "Saving…" : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const tags = (text: string) =>
  text
    .split(/[\s,]+/)
    .map((t) => t.replace(/^#/, ""))
    .filter(Boolean);

const SettingsDialog = ({
  channel,
  onClose,
}: {
  channel: ChannelStatus | null;
  onClose: () => void;
}) => {
  const update = useUpdateChannel();
  const posting = channel && POSTING.includes(channel.channel);
  const [form, setForm] = useState<Record<string, string>>({});
  const v = (key: string, fallback: unknown) =>
    form[key] ?? (fallback === null || fallback === undefined ? "" : String(fallback));
  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  if (!channel) return null;

  const originalTags = channel.posting?.hashtags ?? [];
  const hashtagText = v("hashtags", originalTags.join(" "));
  const hashtags = tags(hashtagText);
  const tagError = hashtags.length > 10
    ? "Use at most 10 hashtags."
    : hashtags.some((tag) => !/^[A-Za-z0-9]{1,30}$/.test(tag))
      ? "Use 1 to 30 letters or digits per hashtag."
      : null;

  const fields = [
    ["minImages", "Min. photos", channel.rules.minImages, 100],
    ["minDescriptionLength", "Min. description length", channel.rules.minDescriptionLength, 5000],
    ["minPrice", "Min. price (₦)", channel.rules.minPrice, 1e12],
    ["maxPrice", "Max. price (₦, blank = none)", channel.rules.maxPrice, 1e12],
    ...(posting ? [
      ["postsPerSlot", "Posts per time slot", channel.posting?.postsPerSlot ?? 1, 10],
      ["vendorCooldownDays", "Days between a vendor’s posts", channel.posting?.vendorCooldownDays ?? 3, 90],
      ["maxHashtags", "Max. hashtags", channel.posting?.maxHashtags ?? 5, 10],
    ] as const : []),
  ] as const;
  const patch: ChannelPatch = {};
  const inputs = fields.map(([key, text, original, max]) => {
    const raw = v(key, original);
    const blank = !raw.trim();
    const value = blank ? null : Number(raw);
    const error = blank
      ? key === "maxPrice" ? null : "This field is required."
      : !/^\d+$/.test(raw.trim()) || Number(raw) > max
        ? `Enter a whole number from 0 to ${max.toLocaleString("en-NG")}.`
        : null;
    if (!error && value !== original) {
      if (key === "postsPerSlot" || key === "vendorCooldownDays" || key === "maxHashtags") {
        patch.posting = { ...patch.posting, [key]: value };
      } else {
        patch.rules = { ...patch.rules, [key]: value };
      }
    }
    return { key, text, raw, error };
  });
  if (posting && hashtags.join(" ") !== originalTags.join(" ")) {
    patch.posting = { ...patch.posting, hashtags };
  }
  const invalid = inputs.some(({ error }) => !!error) || !!tagError;

  return (
    <Dialog open onOpenChange={(o) => !o && (setForm({}), onClose())}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{label(channel.channel)} settings</DialogTitle>
          <DialogDescription>
            Which products qualify{posting ? ", and how posts are written" : ""}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          {inputs.map(({ key, text, raw, error }) => (
            <div className="space-y-1" key={key}>
              <Label htmlFor={`ch-${key}`}>{text}</Label>
              <Input id={`ch-${key}`} inputMode="numeric" value={raw}
                onChange={set(key)} aria-invalid={!!error}
                aria-describedby={error ? `ch-${key}-error` : undefined} />
              {error && (
                <p id={`ch-${key}-error`} className="text-xs text-red-600">{error}</p>
              )}
            </div>
          ))}
        </div>
        {posting && (
          <div className="space-y-1">
            <Label htmlFor="ch-hashtags">Hashtags on every post (no #)</Label>
            <Input id="ch-hashtags" value={hashtagText} onChange={set("hashtags")} />
            {tagError && (
              <p className="text-xs text-red-600">
                {tagError}
              </p>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => (setForm({}), onClose())}>
            Cancel
          </Button>
          <Button
            disabled={update.isPending || invalid || !Object.keys(patch).length}
            onClick={() =>
              update.mutate(
                { channel: channel.channel, patch },
                { onSuccess: () => (setForm({}), onClose()) },
              )
            }
          >
            {update.isPending ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const ChannelsTable = () => {
  const { data, isLoading, error } = useChannels();
  const resume = useResumeChannel();
  const [pending, setPending] = useState<Pending | null>(null);
  const [editing, setEditing] = useState<ChannelStatus | null>(null);
  const channels = data?.entity ?? [];

  if (isLoading) return <CustomLoader />;
  if (error)
    return (
      <p className="rounded-2xl border p-5 text-sm">
        {(error as { message?: string })?.message ?? "Could not load channels."}
      </p>
    );

  return (
    <div className="rounded-2xl border p-5 space-y-3">
      <h2 className="text-sm font-semibold">Channels</h2>
      {channels.length === 0 ? (
        <p className="text-sm text-gray-500">
          No channel is configured on the server. Channels appear once their
          credentials are set in the backend environment.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-gray-500">
              <tr>
                <th className="py-2 font-medium">Channel</th>
                <th className="py-2 font-medium">State</th>
                <th className="py-2 font-medium">Health</th>
                <th className="py-2 font-medium">Synced / pending / failed / rejected</th>
                <th className="py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {channels.map((c) => (
                <tr key={c.channel} className="border-t align-top">
                  <td className="py-3 font-medium">
                    {label(c.channel)}
                    <span className="block text-xs text-gray-500">
                      {POSTING.includes(c.channel) ? "Posts" : "Catalog sync"}
                    </span>
                  </td>
                  <td className="py-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "border-transparent",
                        !c.enabled
                          ? "bg-gray-100 text-gray-700"
                          : isPaused(c)
                            ? "bg-amber-100 text-amber-800"
                            : "bg-green-100 text-green-800",
                      )}
                    >
                      {!c.enabled ? "Off" : isPaused(c) ? "Paused" : "On"}
                    </Badge>
                    {isPaused(c) && (
                      <span className="block text-xs text-gray-500 pt-1">
                        until {formatDateDashTime(c.pausedUntil!)}
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    {humanize(c.health.status)}
                    {c.health.checkedAt && (
                      <span className="block text-xs text-gray-500">
                        {formatDateDashTime(c.health.checkedAt)}
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    {c.counts.synced} / {c.counts.pending} /{" "}
                    <span className={c.counts.failed ? "text-red-700 font-medium" : ""}>
                      {c.counts.failed}
                    </span>{" "}
                    / {c.counts.rejected}
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      {isPaused(c) && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={resume.isPending}
                          onClick={() => resume.mutate(c.channel)}
                        >
                          Resume
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => setEditing(c)}>
                        Settings
                      </Button>
                      <Button
                        size="sm"
                        variant={c.enabled ? "outline" : "default"}
                        onClick={() =>
                          setPending({
                            channel: c.channel,
                            patch: { enabled: !c.enabled },
                            title: `${c.enabled ? "Turn off" : "Turn on"} ${label(c.channel)}?`,
                            body: c.enabled
                              ? "Nothing new is sent to this channel until it's turned back on. What's already there stays."
                              : POSTING.includes(c.channel)
                                ? "PadiSquare's account starts posting vendors' products at the scheduled times."
                                : "Every eligible product is sent to this channel under PadiSquare's account.",
                          })
                        }
                      >
                        {c.enabled ? "Turn off" : "Turn on"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog pending={pending} onClose={() => setPending(null)} />
      <SettingsDialog channel={editing} onClose={() => setEditing(null)} />
    </div>
  );
};

const FailedJobs = ({ channels }: { channels: DistributionChannel[] }) => {
  const [channel, setChannel] = useState<DistributionChannel | "">("");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useFailedJobs(channel, page);
  const retry = useRetryJob();
  const list = data?.entity;
  // Retrying the last job can shrink the page count before the next render.
  if (list && !list.items.length && page > 1 && list.pages < page) {
    setPage(Math.max(1, list.pages));
  }

  return (
    <div className="rounded-2xl border p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Failed jobs</h2>
        <label className="text-sm">
          <span className="sr-only">Channel</span>
          <select
            className="h-9 rounded-md border px-2"
            value={channel}
            onChange={(e) => {
              setChannel(e.target.value as DistributionChannel);
              setPage(1);
            }}
          >
            <option value="">Choose a channel</option>
            {channels.map((c) => (
              <option key={c} value={c}>
                {label(c)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!channel ? null : isLoading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : isError || !list ? (
        <p role="alert">Could not load failed jobs.</p>
      ) : !list.total ? (
        <p className="text-sm text-gray-500">No failed jobs.</p>
      ) : (
        <>
          <ul className="divide-y text-sm">
            {list.items.map((j) => (
              <li key={j.jobId ?? j.productId} className="flex justify-between gap-3 py-2">
                <div>
                  <Link
                    href={`/products/${j.productId}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {j.productId}
                  </Link>
                  <p className="text-xs text-gray-500">
                    {j.failureReason ?? "Failed"} · {j.attempts} attempts
                  </p>
                </div>
                {j.jobId && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={retry.isPending}
                    onClick={() => retry.mutate({ channel, jobId: j.jobId! })}
                  >
                    Retry
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {list.total > 0 && (
            <CustomPagination
              handleNextPage={() => list.hasNextPage && setPage((p) => p + 1)}
              handlePreviousPage={() =>
                list.hasPrevPage && setPage((p) => Math.max(1, p - 1))
              }
            />
          )}
        </>
      )}
    </div>
  );
};

const ProductLookup = () => {
  const [productId, setProductId] = useState("");
  const id = productId.trim();
  const { data, isLoading } = useProductHistory(id);
  const replay = useReplayProduct();
  const history = data?.entity;
  const valid = /^[a-f0-9]{24}$/i.test(id);

  return (
    <div className="rounded-2xl border p-5 space-y-3">
      <h2 className="text-sm font-semibold">Product lookup</h2>
      <div className="flex gap-2">
        <label htmlFor="dist-product" className="sr-only">
          Product ID
        </label>
        <Input
          id="dist-product"
          placeholder="Product ID"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
        />
        <Button
          variant="outline"
          disabled={!valid || replay.isPending}
          onClick={() => replay.mutate(id)}
        >
          Re-sync
        </Button>
      </div>
      {id && !valid && (
        <p className="text-xs text-red-600">Paste the 24-character product ID.</p>
      )}
      {valid && isLoading && <p className="text-sm text-gray-500">Loading…</p>}
      {history && (
        <div className="space-y-3">
          {history.records.length === 0 ? (
            <p className="text-sm text-gray-500">
              Not on any channel yet. Re-sync asks every enabled channel to
              consider it.
            </p>
          ) : (
            <ul className="divide-y text-sm">
              {history.records.map((r) => (
                <li key={r._id} className="py-2 space-y-0.5">
                  <p className="font-medium">
                    {label(r.channel)}: {humanize(r.status)}
                    {r.lastSyncedAt && (
                      <span className="text-gray-500 font-normal">
                        {" "}
                        · synced {formatDateDashTime(r.lastSyncedAt)}
                      </span>
                    )}
                  </p>
                  {r.eligibility && !r.eligibility.eligible && (
                    <p className="text-xs text-gray-600">
                      Not eligible:{" "}
                      {(r.eligibility.reasons ?? [])
                        .map((x) => x.message || x.code)
                        .join("; ")}
                    </p>
                  )}
                  {r.lastError && (
                    <p className="text-xs text-red-700">
                      {humanize(r.lastError.class)}
                      {r.lastError.code ? ` (${r.lastError.code})` : ""}:{" "}
                      {r.lastError.message} · {formatDateDashTime(r.lastError.at)}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {history.attempts.length > 0 && (
            <details className="text-sm">
              <summary className="cursor-pointer text-gray-600">
                Last {history.attempts.length} attempts
              </summary>
              <ul className="pt-2 space-y-1">
                {history.attempts.map((a) => (
                  <li key={a._id} className="text-xs text-gray-600">
                    {formatDateDashTime(a.createdAt)} · {label(a.channel)} ·{" "}
                    {humanize(a.operation)} · {humanize(a.outcome)}
                    {a.message ? ` · ${a.message}` : ""}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
};

const DistributionPage = () => {
  const { data } = useChannels();
  const channels = (data?.entity ?? []).map((c) => c.channel);
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Where vendors&apos; products are published under PadiSquare&apos;s own
        accounts. Problems are also posted to #distribution on Slack.
      </p>
      <ChannelsTable />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FailedJobs channels={channels} />
        <ProductLookup />
      </div>
    </div>
  );
};

export default DistributionPage;
