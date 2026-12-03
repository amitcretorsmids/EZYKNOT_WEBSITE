"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import CertificateVerifier from "@/components/certificates/CertificateVerifier";
import { Skeleton } from "@/components/common/Skeleton";

function VerifyCertificateByIdContent() {
  const { certificateNumber } = useParams();
  const decoded = decodeURIComponent(String(certificateNumber || ""));
  return <CertificateVerifier initialCertificateNumber={decoded} />;
}

export default function VerifyCertificateByIdPage() {
  return (
    <div className="container-page py-12 md:py-16">
      <Suspense fallback={<Skeleton className="mx-auto max-w-3xl h-64" />}>
        <VerifyCertificateByIdContent />
      </Suspense>
    </div>
  );
}
