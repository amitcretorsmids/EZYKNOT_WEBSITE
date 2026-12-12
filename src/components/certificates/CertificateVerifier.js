"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Download, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import Button from "@/components/common/Button";
import { Card, CardContent } from "@/components/common/Card";
import { formatDisplayDate } from "@/lib/utils/format";
import { downloadInternshipCertificatePdf } from "@/lib/certificates/generateInternshipPdf";

export default function CertificateVerifier({ initialCertificateNumber = "" }) {
  const router = useRouter();
  const [certNumber, setCertNumber] = useState(initialCertificateNumber);
  const [prevInitial, setPrevInitial] = useState(initialCertificateNumber);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  if (initialCertificateNumber !== prevInitial) {
    setPrevInitial(initialCertificateNumber);
    setCertNumber(initialCertificateNumber);
  }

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
        const text = await res.text();
        let data = null;
        try {
          data = text ? JSON.parse(text) : null;
        } catch {
          data = null;
        }
        if (!res.ok) {
          throw new Error(data?.error || `Verification failed (status ${res.status}).`);
        }
        if (!data) {
          throw new Error("Verification server returned an empty response. Please try again.");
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
    router.push(`/verify-certificate?id=${encodeURIComponent(clean)}`);
  };

  const handleDownload = async () => {
    if (!result?.certificate) return;
    setDownloading(true);
    try {
      await downloadInternshipCertificatePdf(result.certificate);
    } finally {
      setDownloading(false);
    }
  };

  const cert = result?.certificate;
  const issueDateDisplay =
    cert?.issueDateLabel || (cert?.issueDate ? formatDisplayDate(cert.issueDate) : "12 Sept 2026");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[#102860]">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#102860]">
          Certificate Verification
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Verify any EzyKnot certificate by entering the serial number or scanning its QR code.
        </p>
      </div>

      {/* Serial Number Search Card */}
      <div className="overflow-hidden rounded-2xl border border-[#e6dfd3] border-t-2 border-t-[#f4a100] bg-white p-5 sm:p-6 shadow-md space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
          Certificate Serial Number
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94a3b8]" />
            <input
              type="text"
              placeholder="Enter Certificate Serial Number..."
              value={certNumber}
              onChange={(e) => setCertNumber(e.target.value.toUpperCase())}
              className="h-11 w-full rounded-xl border border-[#cbd5e1] bg-white pl-10 pr-4 text-sm font-medium text-[#102860] placeholder:text-[#94a3b8] focus:border-[#102860] focus:outline-none focus:ring-2 focus:ring-[#102860]/15"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            loading={loading}
            className="h-11 rounded-xl px-7 font-bold"
          >
            Verify
          </Button>
        </form>
        <p className="text-xs text-[#64748b]">
          The serial number is printed on your certificate — format{" "}
          <span className="rounded bg-[#f1f5f9] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#102860]">
            EK/YY/###
          </span>
        </p>
      </div>

      {errorMsg && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-5 flex items-center gap-3 text-sm text-red-800">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </CardContent>
        </Card>
      )}

      {/* Valid Verified Certificate Summary Card (1st Screenshot Format) */}
      {result && result.status === "valid" && cert && (
        <div className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-lg">
          {/* Navy Header Bar */}
          <div className="flex items-center justify-between gap-3 bg-[#102860] px-5 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f4a100] text-[#102860]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span className="text-sm font-bold">Verified Certificate</span>
            </div>
            <span className="rounded-md bg-white/15 px-2.5 py-1 font-mono text-xs font-semibold tracking-wider text-white">
              {cert.certificateNumber}
            </span>
          </div>

          {/* Student Header */}
          <div className="border-b border-[#f1f5f9] px-6 py-6 text-center space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#94a3b8]">
              This Certifies That
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#102860] uppercase">
              {cert.studentName}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748b]">
              {cert.degree || "BBA"} · {cert.organizationName || "EzyKnot Careers Pvt. Ltd"}
            </p>
          </div>

          {/* Details Table */}
          <div className="divide-y divide-[#f1f5f9] px-6 text-xs sm:text-sm">
            {[
              {
                label: "FIELD / DOMAIN",
                value: cert.fieldDomain || cert.domain || cert.courseName,
                highlight: true,
              },
              { label: "TRAINING MODE", value: cert.trainingMode || "Offline" },
              {
                label: "PERIOD",
                value: cert.period || cert.duration || `${cert.startDate} — ${cert.endDate}`,
              },
              { label: "ISSUE DATE", value: issueDateDisplay },
              { label: "ATTENDANCE", value: cert.attendance || "99%", highlight: true },
              { label: "PERFORMANCE", value: cert.performance || "97 %", highlight: true },
              {
                label: "GENERATED BY",
                value: cert.generatedBy || cert.organizationName || "EzyKnot Careers Pvt. Ltd",
              },
              { label: "LAST UPDATED", value: cert.lastUpdated || issueDateDisplay },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#94a3b8]">
                  {row.label}
                </span>
                <span
                  className={`font-semibold text-right ${
                    row.highlight ? "text-[#d98e00]" : "text-[#102860]"
                  }`}
                >
                  {row.value || "—"}
                </span>
              </div>
            ))}
          </div>

          {/* Bottom Bar: Generated Status + Download Certificate Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f5f9] bg-[#faf8f4] px-6 py-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Generated
            </span>
            <Button
              type="button"
              variant="navy"
              size="md"
              loading={downloading}
              onClick={handleDownload}
              leftIcon={<Download className="h-4 w-4" />}
              className="rounded-xl font-bold"
            >
              Download Certificate
            </Button>
          </div>
        </div>
      )}

      {result && result.status === "revoked" && (
        <Card className="border-amber-300 bg-amber-50">
          <CardContent className="p-6 flex items-start gap-3 text-amber-900">
            <ShieldAlert className="h-6 w-6 shrink-0" />
            <div className="space-y-1 text-sm">
              <p className="font-bold">Certificate Revoked</p>
              <p>
                Certificate <strong>{result.certificate.certificateNumber}</strong> (issued to{" "}
                <strong>{result.certificate.studentName}</strong>) has been revoked and is no
                longer valid.
              </p>
              {result.certificate.revocationReason && (
                <p className="text-xs">Reason: {result.certificate.revocationReason}</p>
              )}
            </div>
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
