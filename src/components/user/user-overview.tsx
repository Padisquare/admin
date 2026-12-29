"use client";

import Link from "next/link";
import BackButton from "@/components/common/back-button";
import CustomLoader from "@/components/common/custom-loader";
import { Button } from "@/components/ui/button";
import UserWalletPanel from "@/components/wallet/user-wallet-panel";
import { useUserByIdQuery } from "@/hooks/useUser";
import { UserResponse } from "@/types/user.type";

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex justify-between gap-4 text-sm">
    <dt className="text-gray-500">{label}</dt>
    <dd className="font-medium text-right break-all">{value}</dd>
  </div>
);

/** Where Slack's user links land (/users/:id): who it is, plus their Ads Wallet. */
const UserOverview = ({ userId }: { userId: string }) => {
  const { data, isLoading } = useUserByIdQuery(userId);
  const user = (data as UserResponse | undefined)?.entity;

  if (isLoading) return <CustomLoader />;

  return (
    <div className="space-y-4">
      <BackButton />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">
          {user ? `${user.firstName} ${user.lastName}` : "User"}
        </h1>
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/boosts?vendor=${userId}`}>Boosts</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/users/${userId}/edit`}>Edit user</Link>
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border p-5 space-y-2">
          <h2 className="text-sm font-semibold">Profile</h2>
          {user ? (
            <dl className="space-y-2">
              <Row label="Username" value={`@${user.username}`} />
              <Row label="Email" value={user.email} />
              <Row label="Phone" value={user.phoneNumber ?? "—"} />
              <Row label="Location" value={[user.lga, user.state].filter(Boolean).join(", ") || "—"} />
              <Row label="Verified" value={user.verified ? "Yes" : "No"} />
              <Row label="Active" value={user.isActive ? "Yes" : "No"} />
              <Row label="User ID" value={userId} />
            </dl>
          ) : (
            <p className="text-sm text-gray-500">Profile not found ({userId}).</p>
          )}
        </div>
        <UserWalletPanel userId={userId} />
      </div>
    </div>
  );
};

export default UserOverview;
