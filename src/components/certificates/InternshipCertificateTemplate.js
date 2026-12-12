"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Globe, Mail, MapPin, Calendar } from "lucide-react";
import Button from "@/components/common/Button";
import { downloadInternshipCertificatePdf } from "@/lib/certificates/generateInternshipPdf";

export default function InternshipCertificateTemplate({ certificate }) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [downloading, setDownloading] = useState(false);

  const certId = certificate?.certificateNumber || "EKC/ANU1407";
  const studentName = certificate?.studentName || "Anushka Verma";
  const domain = certificate?.domain || certificate?.courseName || "HR Intern";
  const startDate = certificate?.startDate || "14 July 2026";
  const endDate = certificate?.endDate || "14 September 2026";
  const duration = certificate?.duration || `${startDate} – ${endDate}`;
  const orgRefId = certificate?.orgRefId || "CORPORATE6a86acce224411787210958";
  const directorName = certificate?.directorName || "Kumar Shubham";

  useEffect(() => {
    let active = true;
    const verifyBaseUrl =
      process.env.NEXT_PUBLIC_APP_URL && !process.env.NEXT_PUBLIC_APP_URL.includes("localhost")
        ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")
        : "https://ezyknotcareers.com";
    const verifyUrl = `${verifyBaseUrl}/verify-certificate?id=${encodeURIComponent(certId)}`;

    QRCode.toDataURL(verifyUrl, {
      width: 140,
      margin: 1,
      color: { dark: "#102860", light: "#ffffff" },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [certId]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadInternshipCertificatePdf(certificate);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-xs font-semibold text-[var(--text-secondary)]">
          Dynamic Certificate Preview — QR code links directly to verification page
        </p>
        <Button
          type="button"
          size="sm"
          loading={downloading}
          onClick={handleDownloadPdf}
          leftIcon={<Download className="h-4 w-4" />}
        >
          Download Certificate (PDF)
        </Button>
      </div>

      {/* Printable Certificate Canvas */}
      <div className="relative overflow-hidden rounded-xl border-2 border-[#d4af37]/60 bg-white text-[#102860] shadow-xl print:shadow-none print:border-none">
        {/* Top-Right Certificate ID */}
        <div className="flex justify-end px-6 pt-4">
          <p className="text-xs sm:text-sm font-bold italic text-[#102860]">
            Certificate ID: {certId}
          </p>
        </div>

        {/* Left & Right Ribbon Badges */}
        <div className="hidden sm:flex absolute left-6 top-0 h-32 w-16 flex-col items-center justify-center rounded-b-xl bg-[#0b1f4d] border-x-2 border-b-2 border-[#d4af37] shadow-md">
          <div className="h-11 w-11 rounded-full border-2 border-[#d4af37] bg-white p-1 flex items-center justify-center">
            <img src="/logos/ezyknot-logo-hd.png" alt="EzyKnot" className="h-full w-full object-contain" />
          </div>
          <span className="mt-1 text-[10px] text-[#d4af37]">★</span>
        </div>

        <div className="hidden sm:flex absolute right-6 top-10 h-32 w-20 flex-col items-center justify-center rounded-b-xl bg-[#0b1f4d] border-x-2 border-b-2 border-[#d4af37] shadow-md">
          <div className="h-14 w-14 rounded-full border-2 border-[#d4af37] overflow-hidden bg-[#0f172a] flex items-center justify-center">
            <img
              src="/logos/creators-mind.jpg"
              alt="Creators Mind"
              className="h-full w-full object-cover"
            />
          </div>
          <span className="mt-1 text-[10px] text-[#d4af37]">★</span>
        </div>

        {/* Main Certificate Body */}
        <div className="relative px-6 sm:px-16 pt-2 pb-8 text-center space-y-4 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-10"
          >
            <img
              src="/logos/ezyknot-logo-hd.png"
              alt=""
              className="h-64 w-auto object-contain"
            />
          </div>
          <img
            src="/logos/iso-9001.png"
            alt="ISO 9001 Certified"
            className="hidden sm:block absolute left-5 bottom-36 h-20 w-auto object-contain"
          />
          <div className="flex justify-center">
            <img
              src="/logos/ezyknot-logo-hd.png"
              alt="EzyKnot Careers"
              className="h-16 sm:h-20 w-auto object-contain"
            />
          </div>

          <div className="space-y-1">
            <h2 className="text-3xl sm:text-5xl font-serif font-extrabold tracking-wide text-[#102860]">
              INTERNSHIP
            </h2>
            <div className="flex items-center justify-center gap-3">
              <span className="h-[1.5px] w-14 sm:w-24 bg-[#c59b27]" />
              <span className="text-lg sm:text-2xl font-serif tracking-[0.28em] text-[#b4861e] font-semibold">
                CERTIFICATE
              </span>
              <span className="h-[1.5px] w-14 sm:w-24 bg-[#c59b27]" />
            </div>
            <p className="text-[11px] sm:text-xs font-bold tracking-[0.22em] text-[#102860] pt-1">
              THIS IS TO CERTIFY THAT
            </p>
          </div>

          {/* Student Name */}
          <div className="py-1">
            <p className="text-2xl sm:text-4xl font-serif font-semibold text-[#102860] border-b-2 border-[#c59b27]/70 inline-block px-8 pb-1">
              {studentName}
            </p>
          </div>

          {/* Completion Text */}
          <div className="max-w-2xl mx-auto space-y-2.5 text-xs sm:text-sm text-[#1e293b] leading-relaxed">
            <p>
              has successfully completed the internship program at{" "}
              <span className="font-semibold text-[#102860]">EzyKnot Careers Pvt. Ltd.</span>
              <br />
              in the domain of <span className="font-bold text-[#102860]">{domain}</span> from{" "}
              <span className="font-bold text-[#102860]">{startDate}</span> to{" "}
              <span className="font-bold text-[#102860]">{endDate}</span>.
            </p>
            <p className="text-[11px] sm:text-xs text-[#334155]">
              During this period, the intern demonstrated dedication, a strong willingness to
              learn, and made valuable contributions to the team. We appreciate the commitment
              and effort shown throughout the internship.
            </p>
            <div className="pt-1">
              <p className="text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#102860]">
                AICTE INTERNSHIP APPROVED
              </p>
              <p className="text-[10px] text-[#475569] font-mono">Org. Ref. Id: {orgRefId}</p>
            </div>
          </div>

          {/* Bottom Grid: Domain/Duration | QR Code | Director Signature */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-end pt-6 text-left">
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#d4af37] bg-[#f6edd6] text-[#102860]">
                  <Globe className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold text-[#64748b] uppercase">Domain</p>
                  <p className="font-bold text-[#102860]">{domain}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#d4af37] bg-[#f6edd6] text-[#102860]">
                  <Calendar className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-semibold text-[#64748b] uppercase">Duration</p>
                  <p className="font-bold text-[#102860]">{duration}</p>
                </div>
              </div>
            </div>

            {/* Dynamic QR Code with MSME & MCA */}
            <div className="flex items-center justify-center gap-4">
              <img
                src="/logos/msme.png"
                alt="MSME"
                className="hidden sm:block h-10 w-auto object-contain"
              />
              <div className="flex flex-col items-center justify-center space-y-1">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR code to verify ${certId}`}
                    className="h-20 w-20 rounded border border-[#e2e8f0] p-1 bg-white"
                  />
                ) : (
                  <div className="h-20 w-20 rounded border border-[#e2e8f0] bg-[#faf8f4] animate-pulse" />
                )}
                <p className="text-[10px] font-semibold text-[#102860]">verify your certificate</p>
              </div>
              <img
                src="/logos/mca.png"
                alt="Ministry of Corporate Affairs"
                className="hidden sm:block h-10 w-auto object-contain"
              />
            </div>

            {/* Director Signature (blank line above for manual signature) */}
            <div className="text-center sm:text-right space-y-0.5">
              <div className="h-7 border-b border-[#94a3b8] inline-block w-40" />
              <p className="text-xs font-bold text-[#102860] pt-1">{directorName}</p>
              <p className="text-[11px] text-[#475569]">Director</p>
              <p className="text-[11px] text-[#475569]">EzyKnot Careers Pvt. Ltd.</p>
            </div>
          </div>
        </div>

        {/* Bottom Navy Footer Strip */}
        <div className="bg-[#0b1f4d] text-white px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-[11px] sm:text-xs">
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-[#f4a100]" />
            www.ezyknotcareers.com
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-[#f4a100]" />
            info@ezyknotcareers.com
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#f4a100]" />
            Noida, Patna &amp; Purnea
          </span>
        </div>
      </div>
    </div>
  );
}
