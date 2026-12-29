"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { DISPUTE_REASON_LABELS } from "@/lib/disputes";
import { formatNaira } from "@/lib/orders";
import { DisputeSummary } from "@/types/dispute.type";
import { formatDateDashTime } from "@/utils/formatDate";
import DisputeStatusBadge from "./dispute-status-badge";

export const disputeTableColumns: ColumnDef<DisputeSummary>[] = [
  {
    accessorKey: "_id",
    header: "Dispute",
    cell: ({ row }) => {
      const { _id, order, reason, unreadCount } = row.original;
      const firstItem = order?.items?.[0]?.name;
      return (
        <Link href={`/disputes/${_id}`} className="block space-y-0.5">
          <span className="flex items-center gap-2 font-medium text-blue-600 hover:underline">
            {DISPUTE_REASON_LABELS[reason] ?? reason}
            {unreadCount > 0 && (
              <span className="rounded-full bg-red-600 px-1.5 text-[11px] font-semibold text-white">
                {unreadCount} new
              </span>
            )}
          </span>
          <span className="block max-w-56 truncate text-xs text-gray-500">
            {firstItem ?? _id}
          </span>
        </Link>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <DisputeStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "buyer",
    header: "Buyer / Seller",
    cell: ({ row }) => (
      <span className="text-gray-600">
        {row.original.buyer?.name} <span className="text-gray-400">vs</span>{" "}
        {row.original.seller?.name}
      </span>
    ),
  },
  {
    accessorKey: "order",
    header: "Order total",
    cell: ({ row }) => (
      <span className="text-gray-600">
        {formatNaira(row.original.order?.total ?? row.original.order?.subtotal)}
      </span>
    ),
  },
  {
    accessorKey: "lastMessage",
    header: "Last message",
    cell: ({ row }) => {
      const last = row.original.lastMessage;
      return last ? (
        <span className="block max-w-64 truncate text-gray-600">
          <span className="capitalize text-gray-400">{last.sender}:</span>{" "}
          {last.body}
        </span>
      ) : (
        "—"
      );
    },
  },
  {
    accessorKey: "updatedAt",
    header: "Last activity",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-gray-600">
        {formatDateDashTime(row.original.updatedAt)}
      </span>
    ),
  },
];
