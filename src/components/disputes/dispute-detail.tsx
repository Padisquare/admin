"use client";

import { useState } from "react";
import Link from "next/link";
import BackButton from "@/components/common/back-button";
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
import { Textarea } from "@/components/ui/textarea";
import {
  useDispute,
  useResolveDispute,
  useSendDisputeMessage,
} from "@/hooks/useDisputes";
import {
  DISPUTE_MESSAGE_MAX,
  DISPUTE_NOTE_MIN,
  DISPUTE_OUTCOME_LABELS,
  DISPUTE_REASON_LABELS,
} from "@/lib/disputes";
import { formatNaira, humanize } from "@/lib/orders";
import { cn } from "@/lib/utils";
import {
  DisputeDetail as DisputeDetailType,
  DisputeMessage,
  DisputeOutcome,
} from "@/types/dispute.type";
import { OrderParty } from "@/types/order.type";
import { formatDateDashTime } from "@/utils/formatDate";
import OrderStatusBadge from "../orders/order-status-badge";
import DisputeStatusBadge from "./dispute-status-badge";

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between gap-4 text-sm">
    <dt className="text-gray-500">{label}</dt>
    <dd className="font-medium text-right">{value}</dd>
  </div>
);

const Party = ({ title, party }: { title: string; party: OrderParty }) => (
  <div className="rounded-2xl border p-5 space-y-2">
    <h2 className="text-sm font-semibold">{title}</h2>
    <dl className="space-y-2">
      <Row label="Name" value={party.name} />
      <Row
        label="Username"
        value={party.username ? `@${party.username}` : "—"}
      />
      <Row label="Phone" value={party.phoneNumber ?? "—"} />
    </dl>
  </div>
);

const SENDER_STYLES: Record<DisputeMessage["sender"], string> = {
  buyer: "bg-gray-50 border-gray-200",
  seller: "bg-violet-50 border-violet-200",
  support: "bg-emerald-50 border-emerald-200 ml-auto",
};

const Message = ({
  message,
  names,
}: {
  message: DisputeMessage;
  names: Record<"buyer" | "seller", string>;
}) => {
  const who =
    message.sender === "support"
      ? `Support${message.admin ? ` · ${message.admin.name}` : ""}`
      : `${humanize(message.sender)} · ${names[message.sender]}`;

  return (
    <li
      className={cn(
        "max-w-[85%] w-fit rounded-2xl border p-4 space-y-2",
        SENDER_STYLES[message.sender],
      )}
    >
      <div className="flex flex-wrap items-baseline gap-x-3 text-xs text-gray-500">
        <span className="font-semibold capitalize text-gray-700">{who}</span>
        <time dateTime={message.createdAt}>
          {formatDateDashTime(message.createdAt)}
        </time>
      </div>
      <p className="text-sm whitespace-pre-wrap break-words">{message.body}</p>
      {message.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {message.attachments.map((url) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer">
              {/* Evidence photos live on whatever host the app uploaded them to. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt="Attachment"
                className="h-24 w-24 rounded-lg border object-cover"
              />
            </a>
          ))}
        </div>
      )}
    </li>
  );
};

const OUTCOMES: {
  value: DisputeOutcome;
  title: string;
  describe: (d: DisputeDetailType) => string;
}[] = [
  {
    value: "refund_buyer",
    title: "Refund the buyer",
    describe: (d) => {
      const order = d.order;
      // Mirrors the backend: the delivery fee goes back too unless the courier has the parcel.
      const pickedUp =
        order?.status === "picked_up" ||
        order?.status === "in_transit" ||
        order?.status === "completed";
      const refund = (order?.subtotal ?? 0) + (pickedUp ? 0 : (order?.deliveryFee ?? 0));
      return `The order is cancelled and ${d.buyer.name} is refunded ${formatNaira(refund)}. ${
        pickedUp || !order?.deliveryFee
          ? "That is the item price; the delivery fee is not refunded."
          : "That is the item price plus the delivery fee, as the courier never picked the parcel up, and the shipment is cancelled."
      } The Buyer Protection fee is never refunded.`;
    },
  },
  {
    value: "release_to_seller",
    title: "Pay the seller",
    describe: (d) =>
      `The order counts as confirmed and ${d.seller.name} is paid ${formatNaira(
        d.order?.vendorPayoutAmount ?? d.order?.subtotal,
      )}.`,
  },
];

const ResolveDialog = ({
  dispute,
  open,
  onOpenChange,
}: {
  dispute: DisputeDetailType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [outcome, setOutcome] = useState<DisputeOutcome | null>(null);
  const [note, setNote] = useState("");
  const resolve = useResolveDispute();
  const trimmed = note.trim();
  const canSubmit =
    !!outcome && trimmed.length >= DISPUTE_NOTE_MIN && !resolve.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resolve dispute</DialogTitle>
          <DialogDescription>
            This closes the thread and moves the money. It cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <fieldset className="space-y-2">
          <legend className="sr-only">Outcome</legend>
          {OUTCOMES.map(({ value, title, describe }) => (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer gap-3 rounded-xl border p-3",
                outcome === value && "border-black bg-gray-50",
              )}
            >
              <input
                type="radio"
                name="outcome"
                className="mt-1"
                checked={outcome === value}
                onChange={() => setOutcome(value)}
              />
              <span className="space-y-1">
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-sm text-gray-600">
                  {describe(dispute)}
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="space-y-1">
          <label htmlFor="resolution-note" className="text-sm font-medium">
            Note to the buyer and seller
          </label>
          <Textarea
            id="resolution-note"
            rows={4}
            maxLength={DISPUTE_MESSAGE_MAX}
            placeholder="Explain the decision. Both of them will see this."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <p className="text-xs text-gray-500">
            At least {DISPUTE_NOTE_MIN} characters. Added to the thread as the
            last message.
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={!canSubmit}
            onClick={() =>
              outcome &&
              resolve.mutate(
                { disputeId: dispute._id, outcome, note: trimmed },
                { onSuccess: () => onOpenChange(false) },
              )
            }
          >
            {resolve.isPending
              ? "Resolving…"
              : outcome === "refund_buyer"
                ? "Refund the buyer"
                : outcome === "release_to_seller"
                  ? "Pay the seller"
                  : "Choose an outcome"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const DisputeDetail = ({ disputeId }: { disputeId: string }) => {
  const { data, isPending, isError } = useDispute(disputeId);
  const send = useSendDisputeMessage();
  const finish = useResolveDispute();
  const [reply, setReply] = useState("");
  const [resolving, setResolving] = useState(false);

  if (isPending) return <CustomLoader />;

  const dispute = data?.entity;
  if (isError || !dispute) {
    return (
      <div className="bg-white p-10 text-center space-y-4 rounded-lg border">
        <h2 className="text-xl font-semibold">Dispute not found</h2>
        <BackButton
          href="/disputes"
          label="Back to Disputes"
          className="justify-center"
        />
      </div>
    );
  }

  const { order, resolution } = dispute;
  const isResolved = dispute.status === "resolved";
  const names = { buyer: dispute.buyer.name, seller: dispute.seller.name };
  const trimmedReply = reply.trim();

  return (
    <section className="bg-white p-6 space-y-6 rounded-lg border">
      <BackButton href="/disputes" label="Back to Disputes" />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">
            Dispute: {DISPUTE_REASON_LABELS[dispute.reason] ?? dispute.reason}
          </h1>
          <p className="font-mono text-xs text-muted-foreground">
            {dispute._id}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <DisputeStatusBadge status={dispute.status} />
            <span className="text-sm text-gray-500">
              Opened {formatDateDashTime(dispute.createdAt)}
            </span>
          </div>
        </div>

        {!isResolved && (
          <Button onClick={() => setResolving(true)}>Resolve dispute</Button>
        )}
      </div>

      {isResolved && order?.escrowStatus === "disputed" && resolution && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-3">
          <p role="alert" className="font-semibold">The money step didn’t finish</p>
          <p className="text-sm">
            The payment is still on hold. Retry the saved decision below without changing the outcome or note.
          </p>
          <Button
            disabled={finish.isPending}
            onClick={() => finish.mutate({
              disputeId: dispute._id,
              outcome: resolution.outcome,
              note: resolution.note,
            })}
          >
            {finish.isPending ? "Finishing…" : "Finish resolution"}
          </Button>
        </div>
      )}

      {resolution && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-5 space-y-2">
          <h2 className="text-sm font-semibold">
            {DISPUTE_OUTCOME_LABELS[resolution.outcome]}
          </h2>
          <p className="text-sm whitespace-pre-wrap">{resolution.note}</p>
          <p className="text-xs text-gray-600">
            {formatDateDashTime(resolution.resolvedAt)}
            {resolution.admin ? ` · decided by ${resolution.admin.name}` : ""}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Party title="Buyer" party={dispute.buyer} />
        <Party title="Seller" party={dispute.seller} />
      </div>

      <div className="rounded-2xl border p-5 space-y-2">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold">Order</h2>
          {order && (
            <Link
              href={`/orders/${order._id}`}
              className="text-sm text-blue-600 hover:underline"
            >
              Open order
            </Link>
          )}
        </div>
        {order ? (
          <dl className="space-y-2">
            <Row
              label="Items"
              value={
                (order.items ?? [])
                  .map((item) => `${item.quantity} × ${item.name}`)
                  .join(", ") || "—"
              }
            />
            <Row
              label="Status"
              value={<OrderStatusBadge status={order.status} />}
            />
            <Row
              label="Escrow"
              value={
                <span className="capitalize">
                  {humanize(order.escrowStatus)}
                </span>
              }
            />
            <Row
              label="Fulfilment"
              value={
                order.fulfilmentMethod === "pickup"
                  ? "Buyer collects from seller"
                  : "Courier delivery"
              }
            />
            <Row
              label="Subtotal (seller's payout)"
              value={formatNaira(order.subtotal)}
            />
            <Row
              label="Delivery fee"
              value={formatNaira(order.deliveryFee ?? 0)}
            />
            <Row
              label="Buyer Protection fee"
              value={formatNaira(order.buyerProtectionFee)}
            />
            <Row label="Total (buyer paid)" value={formatNaira(order.total)} />
            {order.refundedAmount !== undefined && (
              <Row label="Refunded" value={formatNaira(order.refundedAmount)} />
            )}
            {order.payoutFailureReason && (
              <Row
                label="Last payout/refund error"
                value={order.payoutFailureReason}
              />
            )}
          </dl>
        ) : (
          <p className="text-sm text-gray-500">This order no longer exists.</p>
        )}
      </div>

      <div className="rounded-2xl border p-5 space-y-4">
        <h2 className="text-sm font-semibold">Conversation</h2>
        <ol className="space-y-3">
          {dispute.messages.map((message) => (
            <Message key={message._id} message={message} names={names} />
          ))}
        </ol>

        {isResolved ? (
          <p className="text-sm text-gray-500 border-t pt-4">
            This dispute is resolved, so the conversation is closed.
          </p>
        ) : (
          <form
            className="space-y-2 border-t pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!trimmedReply || send.isPending) return;
              send.mutate(
                { disputeId: dispute._id, body: trimmedReply },
                { onSuccess: () => setReply("") },
              );
            }}
          >
            <label htmlFor="dispute-reply" className="text-sm font-medium">
              Reply as support
            </label>
            <Textarea
              id="dispute-reply"
              rows={3}
              maxLength={DISPUTE_MESSAGE_MAX}
              placeholder="Both the buyer and the seller will see this."
              value={reply}
              onChange={(e) => setReply(e.target.value)}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={!trimmedReply || send.isPending}>
                {send.isPending ? "Sending…" : "Send reply"}
              </Button>
            </div>
          </form>
        )}
      </div>

      <ResolveDialog
        dispute={dispute}
        open={resolving}
        onOpenChange={setResolving}
      />
    </section>
  );
};

export default DisputeDetail;
