export const dynamic = "force-dynamic";

import DepositClient from "@/components/DepositClient";
import { Suspense } from "react";

function DepositWrapper() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DepositClient />
    </Suspense>
  );
}

export default function DepositPage() {
  return <DepositWrapper />;
}
