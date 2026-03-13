export const dynamic = "force-dynamic";

import DepositClient from "@/components/DepositClient";
import DotsLoader from "@/components/Loader";
import { Suspense } from "react";

function DepositWrapper() {
  return (
    <Suspense fallback={<div><DotsLoader/></div>}>
      <DepositClient />
    </Suspense>
  );
}

export default function DepositPage() {
  return <DepositWrapper />;
}
