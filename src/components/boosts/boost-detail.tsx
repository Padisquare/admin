"use client";

import Link from "next/link";
import BackButton from "@/components/common/back-button";
import CustomLoader from "@/components/common/custom-loader";
import { useBoost } from "@/hooks/useBoosts";
import {
  formatCredits,
  FUNDING_WAIT_HOURS,
  hoursSince,
} from "@/lib/boosts";
import { humanize } from "@/lib/orders";
import { BoostPlacement } from "@/types/boost.type";
import { formatDateDashTime } from "@/utils/formatDate";
import { BoostStatusBadge, PlacementStatusBadge } from "./boost-badges";

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between gap-4 text-sm">
    <dt className="text-gray-500">{label}</dt>
    <dd className="font-medium text-right break-all">{value}</dd>
  </div>
);

const Placement = ({ p }: { p: BoostPlacement }) => {
  const waited = hoursSince(p.awaitingSince);
  return (
    <div className="rounded-2xl border p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{p.label}</h2>
        <PlacementStatusBadge status={p.status} />
      </div>
      {p.status === "awaiting_funding" && (
        <p
          role="status"
          className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900"
        >
          Waiting {waited}h for the Meta ad account to be funded. The vendor
          is refunded this share after {FUNDING_WAIT_HOURS}h (
          {Math.max(0, FUNDING_WAIT_HOURS - waited)}h left).{" "}
          <Link href="/ad-funding" className="underline font-medium">
            Ad funding
          </Link>
        </p>
      )}
      {p.endReason && (
        <p className="rounded-lg bg-gray-50 border p-3 text-sm">
          Ended early: {p.endReason}
        </p>
      )}
      <dl className="space-y-2">
        <Row label="Allocated" value={formatCredits(p.allocated)} />
        <Row label="Delivered" value={formatCredits(p.delivered)} />
        <Row label="Returned" value={formatCredits(p.returned)} />
        {!!p.overshoot && (
          <Row
            label="Absorbed by PadiSquare"
            value={formatCredits(p.overshoot)}
          />
        )}
        <Row label="Starts" value={formatDateDashTime(p.startsAt)} />
        <Row label="Ends" value={formatDateDashTime(p.endsAt)} />
        {p.stoppedAt && (
          <Row label="Stopped" value={formatDateDashTime(p.stoppedAt)} />
        )}
        {p.stats && (
          <>
            <Row label="Impressions" value={p.stats.impressions.toLocaleString()} />
            <Row label="Clicks" value={p.stats.clicks.toLocaleString()} />
          </>
        )}
        {p.lastSyncedAt && (
          <Row label="Last synced" value={formatDateDashTime(p.lastSyncedAt)} />
        )}
        {p.external?.adSetId && (
          <Row label="Meta ad set" value={p.external.adSetId} />
        )}
        {p.external?.adId && <Row label="Meta ad" value={p.external.adId} />}
      </dl>
    </div>
  );
};

const BoostDetail = ({ boostId }: { boostId: string }) => {
  const { data, isLoading, error } = useBoost(boostId);
  const boost = data?.entity;

  if (isLoading) return <CustomLoader />;
  if (error || !boost)
    return (
      <div className="space-y-4">
        <BackButton />
        <p className="rounded-2xl border p-5 text-sm">
          {(error as { message?: string })?.message ?? "Boost not found."}
        </p>
      </div>
    );

  return (
    <div className="space-y-4">
      <BackButton />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">Boost {boost.id}</h1>
          <p className="text-sm text-gray-500">
            Paid {formatDateDashTime(boost.createdAt)} · {boost.days} days ·{" "}
            {humanize(boost.mode)}
          </p>
        </div>
        <BoostStatusBadge status={boost.status} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border p-5 space-y-2">
          <h2 className="text-sm font-semibold">Credits</h2>
          <dl className="space-y-2">
            <Row label="Amount" value={formatCredits(boost.amount)} />
            <Row label="Delivered" value={formatCredits(boost.delivered)} />
            <Row label="Remaining" value={formatCredits(boost.remaining)} />
            <Row label="Returned to wallet" value={formatCredits(boost.returned)} />
            <Row label="Impressions" value={boost.stats.impressions.toLocaleString()} />
            <Row label="Clicks" value={boost.stats.clicks.toLocaleString()} />
          </dl>
        </div>
        <div className="rounded-2xl border p-5 space-y-2">
          <h2 className="text-sm font-semibold">Vendor and products</h2>
          <dl className="space-y-2">
            <Row
              label="Vendor"
              value={
                boost.vendor ? (
                  <Link
                    href={`/users/${boost.vendor}`}
                    className="text-blue-600 hover:underline"
                  >
                    {boost.vendor}
                  </Link>
                ) : (
                  "—"
                )
              }
            />
            <Row label="Starts" value={formatDateDashTime(boost.startsAt)} />
            <Row label="Ends" value={formatDateDashTime(boost.endsAt)} />
            {boost.endingAt && !boost.closedAt && (
              <Row
                label="Ending (settling Meta spend)"
                value={formatDateDashTime(boost.endingAt)}
              />
            )}
            {boost.closedAt && (
              <Row label="Closed" value={formatDateDashTime(boost.closedAt)} />
            )}
          </dl>
          <ul className="pt-2 space-y-1 text-sm">
            {boost.products.map((id) => (
              <li key={id}>
                <Link
                  href={`/products/${id}`}
                  className="text-blue-600 hover:underline break-all"
                >
                  {id}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {boost.placements.map((p) => (
          <Placement key={p.platform} p={p} />
        ))}
      </div>
    </div>
  );
};

export default BoostDetail;
