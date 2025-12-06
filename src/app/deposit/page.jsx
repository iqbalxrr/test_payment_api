
import DepositClient from "@/components/DepositClient";
import { Suspense } from "react";


export default function DepositPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DepositClient/>
    </Suspense>
  );
}
