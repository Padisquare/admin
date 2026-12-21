import { Suspense } from "react";
import BoostsPage from "@/components/boosts/boosts-page";

export default function Page() {
  return (
    <Suspense>
      <BoostsPage />
    </Suspense>
  );
}
