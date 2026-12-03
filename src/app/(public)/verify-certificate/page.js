import CertificateVerifier from "@/components/certificates/CertificateVerifier";

export const metadata = {
  title: "Verify Certificate",
  description: "Verify Ezyknot student certificates by Certificate Number or QR code.",
};

export default function VerifyCertificatePage() {
  return (
    <div className="container-page py-12 md:py-16">
      <CertificateVerifier />
    </div>
  );
}
