"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CertificateVerifier from "@/components/certificates/CertificateVerifier";
import { Skeleton } from "@/components/common/Skeleton";

function VerifyCertificateQueryContent() {
  const searchParams = useSearchParams();
  const idFromQuery =
    searchParams.get("id") || searchParams.get("certificateNumber") || "";
  return <CertificateVerifier initialCertificateNumber={idFromQuery} />;
}

export default function VerifyCertificatePage() {
  return (
    <div className="container-page py-12 md:py-16">
      <Suspense fallback={<Skeleton className="mx-auto max-w-2xl h-64" />}>
        <VerifyCertificateQueryContent />
      </Suspense>
    </div>
  );
}
