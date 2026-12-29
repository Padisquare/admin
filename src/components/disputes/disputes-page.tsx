"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { CustomTable } from "@/components/common/custom-table";
import CustomPagination from "@/components/common/custom-pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";
import { useDisputes } from "@/hooks/useDisputes";
import { DISPUTE_FILTERS } from "@/lib/disputes";
import { disputeTableColumns } from "./dispute-column";

type Filter = (typeof DISPUTE_FILTERS)[number]["value"];

const DisputesPage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState<Filter>("awaiting_support");
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 500);

  const { disputes, isLoading, isFetching, pagination } = useDisputes({
    page: currentPage,
    limit: 10,
    search: debouncedSearch.trim(),
    status: filter === "all" ? undefined : filter,
  });

  return (
    <div className="bg-white pt-2 rounded-lg border px-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
        <div className="flex flex-wrap gap-2">
          {DISPUTE_FILTERS.map(({ value, label }) => (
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

        <div className="relative w-96 max-w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Dispute ID, order ID or payment reference..."
            className="pl-10 h-11 border-slate-200 rounded-xl"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </div>

      <div className="p-5 space-y-4">
        <CustomTable
          data={disputes}
          loading={isLoading || isFetching}
          columns={disputeTableColumns}
          emptyState={{
            title: debouncedSearch ? "No Results Found" : "No Disputes Here",
            message: debouncedSearch
              ? `We couldn't find any disputes matching "${debouncedSearch}"`
              : filter === "awaiting_support"
                ? "No dispute is waiting for a reply from support."
                : "There are no disputes in this view.",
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

export default DisputesPage;
