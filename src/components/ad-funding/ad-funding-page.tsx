"use client";

import { useState } from "react";
import Link from "next/link";
import CustomLoader from "@/components/common/custom-loader";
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
import { Textarea } from "@/components/ui/textarea";
import { useAdFunding, useRecordAdFunding } from "@/hooks/useBoosts";
import { FUNDING_WAIT_HOURS, hoursSince } from "@/lib/boosts";
import { formatNaira, humanize } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { AdFundingEntryKind } from "@/types/boost.type";
import { formatDateDashTime } from "@/utils/formatDate";

const Stat = ({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "warn";
}) => (
  <div
    className={cn(
      "rounded-2xl border p-5 space-y-1",
      tone === "warn" && "border-amber-300 bg-amber-50",
    )}
  >
    <p className="text-sm text-gray-500">{label}</p>
    <p className="text-2xl font-semibold">{value}</p>
    {hint && <p className="text-xs text-gray-500">{hint}</p>}
  </div>
);

const REFERENCE = /^[\w./:-]{3,100}$/;

const RecordForm = () => {
  const record = useRecordAdFunding();
  const [kind, setKind] = useState<AdFundingEntryKind>("top_up");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);

  const value = Number(amount);
  const problem = !amount
    ? "Enter an amount"
    : !Number.isInteger(value) || value === 0
      ? "Use a whole naira amount"
      : kind === "top_up" && value < 0
        ? "A top-up must be positive; use an adjustment to reduce"
        : !REFERENCE.test(reference.trim())
          ? "Enter the bank or card reference (letters, digits, . / : - _)"
          : kind === "adjustment" && note.trim().length < 5
            ? "Explain the adjustment in a note"
            : null;

  const submit = () =>
    record.mutate(
      {
        kind,
        amount: value,
        reference: reference.trim(),
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          setConfirming(false);
          setAmount("");
          setReference("");
          setNote("");
        },
      },
    );

  return (
    <div className="rounded-2xl border p-5 space-y-4">
      <h2 className="text-sm font-semibold">Record money on the Meta ad account</h2>
      <div className="flex gap-2" role="radiogroup" aria-label="Entry type">
        {(["top_up", "adjustment"] as const).map((k) => (
          <Button
            key={k}
            type="button"
            size="sm"
            role="radio"
            aria-checked={kind === k}
            variant={kind === k ? "default" : "outline"}
            onClick={() => setKind(k)}
          >
            {k === "top_up" ? "Top-up" : "Adjustment"}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="funding-amount">Amount (₦)</Label>
          <Input
            id="funding-amount"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d-]/g, ""))}
            placeholder={kind === "top_up" ? "500000" : "-2500"}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="funding-reference">Bank or card reference</Label>
          <Input
            id="funding-reference"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="BANK-123456"
          />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="funding-note">
          Note {kind === "adjustment" ? "(required)" : "(optional)"}
        </Label>
        <Textarea
          id="funding-note"
          value={note}
          maxLength={500}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      {amount && problem && <p className="text-sm text-red-600">{problem}</p>}
      <Button disabled={!!problem} onClick={() => setConfirming(true)}>
        Review
      </Button>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm {kind === "top_up" ? "top-up" : "adjustment"}</DialogTitle>
            <DialogDescription>
              {kind === "top_up"
                ? `Record ${formatNaira(value)} loaded onto the Meta ad account, reference ${reference.trim()}?`
                : `Change the Meta ad account balance by ${formatNaira(value)}, reference ${reference.trim()}?`}{" "}
              A reference can only be recorded once.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button disabled={record.isPending} onClick={submit}>
              {record.isPending ? "Recording…" : "Record"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const AdFundingPage = () => {
  const { data, isLoading, error } = useAdFunding();
  const meta = data?.entity?.meta;

  if (isLoading) return <CustomLoader />;
  if (error || !meta)
    return (
      <p className="rounded-2xl border p-5 text-sm">
        {(error as { message?: string })?.message ?? "Could not load ad funding."}
      </p>
    );

  const waited = hoursSince(meta.awaiting.oldestSince);
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Money PadiSquare has put on the Meta ad account for Boosts. Paying for a
        Boost reserves its Facebook &amp; Instagram share; Meta&apos;s reported
        spend draws the balance down.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Stat label="Funded" value={formatNaira(meta.funded)} />
        <Stat
          label="Reserved"
          value={formatNaira(meta.reserved)}
          hint="Still needed by scheduled and running Boosts"
        />
        <Stat
          label="Available"
          value={formatNaira(meta.available)}
          tone={meta.available <= 0 ? "warn" : undefined}
        />
        <Stat
          label="Waiting for funding"
          value={formatNaira(meta.awaiting.amount)}
          hint={`${meta.awaiting.count} Boost${meta.awaiting.count === 1 ? "" : "s"}`}
          tone={meta.awaiting.count ? "warn" : undefined}
        />
      </div>

      {meta.awaiting.count > 0 && (
        <p
          role="status"
          className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900"
        >
          Fund at least {formatNaira(Math.max(0, meta.awaiting.amount - meta.available))}.
          The oldest Boost has waited {waited}h; it is refunded after{" "}
          {FUNDING_WAIT_HOURS}h.{" "}
          {meta.awaiting.oldestBoost && (
            <Link
              href={`/boosts/${meta.awaiting.oldestBoost}`}
              className="underline font-medium"
            >
              Open it
            </Link>
          )}
        </p>
      )}

      <RecordForm />

      <div className="rounded-2xl border p-5 space-y-3">
        <h2 className="text-sm font-semibold">Recent entries</h2>
        {meta.recent.length === 0 ? (
          <p className="text-sm text-gray-500">Nothing recorded yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-gray-500">
              <tr>
                <th className="py-2 font-medium">When</th>
                <th className="py-2 font-medium">Type</th>
                <th className="py-2 font-medium">Amount</th>
                <th className="py-2 font-medium">Reference</th>
                <th className="py-2 font-medium">Note</th>
              </tr>
            </thead>
            <tbody>
              {meta.recent.map((e) => (
                <tr key={e.reference} className="border-t">
                  <td className="py-2">{formatDateDashTime(e.at)}</td>
                  <td className="py-2">{humanize(e.kind)}</td>
                  <td className="py-2">{formatNaira(e.amount)}</td>
                  <td className="py-2 break-all">{e.reference}</td>
                  <td className="py-2 text-gray-600">{e.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdFundingPage;
