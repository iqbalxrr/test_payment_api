import DotsLoader from "@/components/Loader";
import SignUpClient from "@/components/SignUpClient";
import { Suspense } from "react";


export default function Page() {
  return (
    <Suspense fallback={<DotsLoader/>}>
      <SignUpClient />
    </Suspense>
  );
}
