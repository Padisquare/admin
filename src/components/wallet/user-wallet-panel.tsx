"use client";

import { useState } from "react";
import Link from "next/link";
import CustomPagination from "@/components/common/custom-pagination";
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
  useAdminWallet,
  useAdminWalletTransactions,
  useSetWalletLimit,
} from "@/hooks/useBoosts";
import { formatCredits, WALLET_KIND_LABELS } from "@/lib/boosts";
import { cn } from "@/lib/utils";
import { formatDateDashTime } from "@/utils/formatDate";

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between gap-4 text-sm">
    <dt className="text-gray-500">{label}</dt>
    <dd className="font-medium text-right">{value}</dd>
  </div>
);

const LimitEditor = ({
  userId,
  override,
}: {
  userId: string;
  override: number | null;
}) => {
  const setLimit = useSetWalletLimit(userId);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(override ? String(override) : "");
  const n = Number(value);
  const valid = Number.isInteger(n) && n >= 1000;

  return (
    <>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          Change limit
        </Button>
        {override !== null && (
          <Button
            size="sm"
            variant="outline"
            disabled={setLimit.isPending}
            onClick={() => setLimit.mutate(null)}
          >
            Reset to default
          </Button>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Wallet limit for this vendor</DialogTitle>
            <DialogDescription>
              The most credits this wallet may hold. Use it when a vendor asks
              by email to fund more than the default cap.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1">
            <Label htmlFor="wallet-limit">Limit (₦, at least 1,000)</Label>
            <Input
              id="wallet-limit"
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!valid || setLimit.isPending}
              onClick={() =>
                setLimit.mutate(n, { onSuccess: () => setOpen(false) })
              }
            >
              {setLimit.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

const UserWalletPanel = ({ userId }: { userId: string }) => {
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useAdminWallet(userId);
  const transactions = useAdminWalletTransactions(userId, page);
  const wallet = data?.entity;
  const list = transactions.data?.entity;

  return (
    <div className="rounded-2xl border p-5 space-y-4">
      <h2 className="text-sm font-semibold">Ads Wallet</h2>
      {isLoading ? (
        <p className="text-sm text-gray-500">Loading…</p>
      ) : error || !wallet ? (
        <p className="text-sm text-gray-500">
          {(error as { message?: string })?.message ?? "No wallet."}
        </p>
      ) : (
        <>
          {!wallet.consistent && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 border border-red-300 p-3 text-sm text-red-800"
            >
              The stored balance ({formatCredits(wallet.balance)}) does not match
              the transaction history ({formatCredits(wallet.derivedBalance)}).
              Don&apos;t adjust anything; escalate to engineering.
            </p>
          )}
          <dl className="space-y-2">
            <Row label="Balance" value={formatCredits(wallet.balance)} />
            <Row label="Held by running Boosts" value={formatCredits(wallet.held)} />
            <Row
              label="Limit"
              value={`${formatCredits(wallet.limit)}${wallet.limitOverride !== null ? " (custom)" : ""}`}
            />
          </dl>
          <LimitEditor userId={userId} override={wallet.limitOverride} />
        </>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Transactions</h3>
        {!list?.items.length ? (
          <p className="text-sm text-gray-500">
            {transactions.isLoading ? "Loading…" : "No transactions yet."}
          </p>
        ) : (
          <ul className="divide-y text-sm">
            {list.items.map((t) => (
              <li key={t.id} className="flex justify-between gap-3 py-2">
                <div>
                  <p className="font-medium">
                    {WALLET_KIND_LABELS[t.kind] ?? t.kind}
                    {t.boostId && (
                      <Link
                        href={`/boosts/${t.boostId}`}
                        className="ml-2 text-xs text-blue-600 hover:underline"
                      >
                        Boost
                      </Link>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t.description} · {formatDateDashTime(t.createdAt)}
                  </p>
                </div>
                <span
                  className={cn(
                    "font-medium whitespace-nowrap",
                    t.amountMinor < 0 ? "text-red-700" : "text-green-700",
                  )}
                >
                  {t.amountMinor > 0 ? "+" : ""}
                  {(t.amountMinor / 100).toLocaleString("en-NG", {
                    maximumFractionDigits: 2,
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
        {list && list.pages > 1 && (
          <CustomPagination
            handleNextPage={() => list.hasNextPage && setPage((p) => p + 1)}
            handlePreviousPage={() =>
              list.hasPrevPage && setPage((p) => Math.max(1, p - 1))
            }
          />
        )}
      </div>
    </div>
  );
};

export default UserWalletPanel;
