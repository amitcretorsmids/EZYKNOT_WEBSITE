"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Badge from "@/components/common/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";
import { formatDisplayDate } from "@/lib/utils/format";

export default function CertificateVerifier({ initialCertificateNumber = "" }) {
  const router = useRouter();
  const [certNumber, setCertNumber] = useState(initialCertificateNumber);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!initialCertificateNumber) return;
    let active = true;
    const clean = String(initialCertificateNumber).trim().toUpperCase();
    async function runVerification() {
      setLoading(true);
      setErrorMsg("");
      setResult(null);
      try {
        const res = await fetch(
          `/api/certificates/verify?certificateNumber=${encodeURIComponent(clean)}`
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Verification request failed.");
        }
        if (active) setResult(data);
      } catch (err) {
        if (active) setErrorMsg(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    runVerification();
    return () => {
      active = false;
    };
  }, [initialCertificateNumber]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = certNumber.trim().toUpperCase();
    if (!clean) {
      setErrorMsg("Please enter a certificate number.");
      return;
    }
    router.push(`/verify-certificate/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="text-center space-y-3">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--brand-primary)]">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Certificate Verification</h1>
        <p className="text-[var(--text-secondary)]">
          Verify the authenticity of any Ezyknot certificate by entering the Certificate Number or
          scanning the QR code printed on the certificate.
        </p>
      </div>

      <Card className="shadow-[var(--shadow-md)]">
        <CardHeader>
          <CardTitle>Verify by Certificate Number</CardTitle>
          <CardDescription>
            Example format: EZY-2026-00001. Verification checks trusted server records in real time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Enter Certificate Number..."
                value={certNumber}
                onChange={(e) => setCertNumber(e.target.value.toUpperCase())}
                leftIcon={<Award className="h-4 w-4" />}
              />
            </div>
            <Button
              type="submit"
              size="md"
              loading={loading}
              leftIcon={<Search className="h-4 w-4" />}
            >
              Verify Certificate
            </Button>
          </form>

          <div className="flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--surface-muted)]/60 px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
            <QrCode className="h-4 w-4 shrink-0" />
            <span>
              QR codes printed on certificates automatically route to{" "}
              <code className="font-mono font-semibold">/verify-certificate/CERTIFICATE_NUMBER</code>.
            </span>
          </div>
        </CardContent>
      </Card>

      {errorMsg && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-5 flex items-center gap-3 text-sm text-red-800">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </CardContent>
        </Card>
      )}

      {result && result.status === "valid" && result.certificate && (
        <Card className="border-emerald-200 bg-emerald-50/40 shadow-[var(--shadow-md)]">
          <CardHeader className="border-b border-emerald-200/70">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-emerald-800">
                <CheckCircle2 className="h-6 w-6" />
                <CardTitle className="text-emerald-900">Verified Authentic Certificate</CardTitle>
              </div>
              <Badge variant="success">Valid</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Certificate Number</p>
              <p className="font-mono font-bold text-[var(--text-primary)]">
                {result.certificate.certificateNumber}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Student Name</p>
              <p className="font-semibold text-[var(--text-primary)]">
                {result.certificate.studentName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Course Name</p>
              <p className="font-semibold text-[var(--text-primary)]">
                {result.certificate.courseName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Issue Date</p>
              <p className="font-semibold text-[var(--text-primary)]">
                {formatDisplayDate(result.certificate.issueDate)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Issuing Organization</p>
              <p className="font-semibold text-[var(--text-primary)]">
                {result.certificate.organizationName}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Verification Status</p>
              <p className="font-semibold text-emerald-700">Verified & Active</p>
            </div>
          </CardContent>
        </Card>
      )}

      {result && result.status === "revoked" && result.certificate && (
        <Card className="border-amber-300 bg-amber-50">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-amber-900">
                <ShieldAlert className="h-6 w-6" />
                <CardTitle className="text-amber-950">Certificate Revoked</CardTitle>
              </div>
              <Badge variant="warning">Revoked</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-amber-900">
            <p>
              Certificate <strong>{result.certificate.certificateNumber}</strong> (issued to{" "}
              <strong>{result.certificate.studentName}</strong>) has been revoked and is no longer
              valid.
            </p>
            {result.certificate.revocationReason && (
              <p className="text-xs">Reason: {result.certificate.revocationReason}</p>
            )}
          </CardContent>
        </Card>
      )}

      {result && result.status === "invalid" && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 flex items-start gap-3 text-red-900">
            <AlertTriangle className="h-6 w-6 shrink-0" />
            <div>
              <h3 className="font-bold">Invalid Certificate Number</h3>
              <p className="text-sm mt-1">
                {result.message ||
                  "We could not find a certificate matching this identifier. Please check the number and try again."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
