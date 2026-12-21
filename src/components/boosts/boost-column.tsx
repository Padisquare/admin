"use client";

import { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { formatCredits } from "@/lib/boosts";
import { humanize } from "@/lib/orders";
import { Boost } from "@/types/boost.type";
import { formatDateDashTime } from "@/utils/formatDate";
import { BoostStatusBadge, PlacementStatusBadge } from "./boost-badges";

export const boostTableColumns: ColumnDef<Boost>[] = [
  {
    accessorKey: "id",
    header: "Boost",
    cell: ({ row }) => {
      const { id, products, mode } = row.original;
      return (
        <Link href={`/boosts/${id}`} className="block space-y-0.5">
          <span className="font-medium text-blue-600 hover:underline">
            {products.length === 1
              ? "1 product"
              : `${products.length} products`}{" "}
            · {humanize(mode)}
          </span>
          <span className="block text-xs text-gray-500">{id}</span>
        </Link>
      );
    },
  },
  {
    accessorKey: "vendor",
    header: "Vendor",
    cell: ({ row }) =>
      row.original.vendor ? (
        <Link
          href={`/users/${row.original.vendor}`}
          className="text-xs text-blue-600 hover:underline"
        >
          {row.original.vendor}
        </Link>
      ) : (
        "—"
      ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <BoostStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "placements",
    header: "Placements",
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1">
        {row.original.placements.map((p) => (
          <span key={p.platform} className="flex items-center gap-1 text-xs">
            {p.label}
            <PlacementStatusBadge status={p.status} />
          </span>
        ))}
      </div>
    ),
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => formatCredits(row.original.amount),
  },
  {
    accessorKey: "delivered",
    header: "Delivered",
    cell: ({ row }) => formatCredits(row.original.delivered),
  },
  {
    accessorKey: "createdAt",
    header: "Paid",
    cell: ({ row }) => formatDateDashTime(row.original.createdAt),
  },
];
