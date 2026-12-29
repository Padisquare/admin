"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CustomTable } from "@/components/common/custom-table";
import CustomPagination from "@/components/common/custom-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBoosts } from "@/hooks/useBoosts";
import { useDebounce } from "@/hooks/useDebounce";
import { BOOST_FILTERS } from "@/lib/boosts";
import { boostTableColumns } from "./boost-column";

type Filter = (typeof BOOST_FILTERS)[number]["value"];
const isObjectId = (v: string) => /^[a-f0-9]{24}$/i.test(v);

const BoostsPage = () => {
  // /users/:id links here with ?vendor=<id>.
  const initialVendor = useSearchParams().get("vendor") ?? "";
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState<Filter>(
    initialVendor ? "all" : "active",
  );
  const [vendor, setVendor] = useState(initialVendor);
  const debouncedVendor = useDebounce(vendor.trim(), 500);
  const vendorFilter = isObjectId(debouncedVendor) ? debouncedVendor : undefined;

  const { boosts, isLoading, isFetching, pagination } = useBoosts({
    page: currentPage,
    limit: 10,
    status: filter === "all" ? undefined : filter,
    vendor: vendorFilter,
  });

  return (
    <div className="bg-white pt-2 rounded-lg border px-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
        <div className="flex flex-wrap gap-2">
          {BOOST_FILTERS.map(({ value, label }) => (
            <Button
              key={value}
              size="sm"
              variant={filter === value ? "default" : "outline"}
              onClick={() => {
                setFilter(value);
                setCurrentPage(1);
              }}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="w-96 max-w-full space-y-1">
          <label htmlFor="boost-vendor" className="sr-only">
            Vendor ID
          </label>
          <Input
            id="boost-vendor"
            placeholder="Filter by vendor ID"
            className="h-11 border-slate-200 rounded-xl"
            value={vendor}
            onChange={(e) => {
              setVendor(e.target.value);
              setCurrentPage(1);
            }}
          />
          {vendor.trim() && !isObjectId(vendor.trim()) && (
            <p className="text-xs text-red-600">
              Paste the vendor&apos;s 24-character user ID.
            </p>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">
        <CustomTable
          data={boosts}
          loading={isLoading || isFetching}
          columns={boostTableColumns}
          emptyState={{
            title: "No Boosts Here",
            message: "There are no Boosts in this view.",
          }}
        />
        <div className="grid grid-cols-2 items-center border-t pt-3">
          <p className="text-sm">
            Showing page <b>{pagination.page}</b> of <b>{pagination.pages}</b>{" "}
            ({pagination.total} total)
          </p>
          <CustomPagination
            handleNextPage={() =>
              pagination.hasNextPage && setCurrentPage((p) => p + 1)
            }
            handlePreviousPage={() =>
              pagination.hasPrevPage && setCurrentPage((p) => Math.max(p - 1, 1))
            }
          />
        </div>
      </div>
    </div>
  );
};

export default BoostsPage;
