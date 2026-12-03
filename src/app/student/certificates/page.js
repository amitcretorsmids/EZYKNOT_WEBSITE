"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Award, Download, ExternalLink } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { queryCollection, where, orderBy } from "@/lib/firebase/firestore";
import { getAuthorizedDownloadUrl } from "@/lib/storage/upload";
import { formatDisplayDate } from "@/lib/utils/format";
import { CERTIFICATE_STATUS } from "@/constants/enums";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import { Card, CardContent } from "@/components/common/Card";
import EmptyState from "@/components/common/EmptyState";

export default function StudentCertificatesPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    queryCollection("certificates", [
      where("studentId", "==", user.uid),
      orderBy("issueDate", "desc"),
    ])
      .then((list) => {
        if (active) setCertificates(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleDownloadPdf = async (cert) => {
    try {
      if (cert.certificateKey) {
        const signed = await getAuthorizedDownloadUrl(cert.certificateKey);
        window.open(signed, "_blank", "noopener,noreferrer");
        return;
      }
      if (cert.certificateURL) {
        window.open(cert.certificateURL, "_blank", "noopener,noreferrer");
        return;
      }
      toast.error("PDF file is not attached to this certificate yet.");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">My Certificates</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Download verified PDF certificates and share your public verification URL.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading certificates...</p>
      ) : certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates issued yet"
          description="Authorized certificates issued by Ezyknot administrators appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {certificates.map((cert) => (
            <Card key={cert.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
                    {cert.certificateNumber || cert.id}
                  </span>
                  <Badge
                    variant={
                      cert.status === CERTIFICATE_STATUS.REVOKED ? "danger" : "success"
                    }
                  >
                    {cert.status === CERTIFICATE_STATUS.REVOKED ? "Revoked" : "Verified"}
                  </Badge>
                </div>
                <h2 className="text-lg font-bold">{cert.courseName}</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Issued on {formatDisplayDate(cert.issueDate)} • {cert.organizationName || "Ezyknot"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-default)]">
                <Button
                  size="sm"
                  onClick={() => handleDownloadPdf(cert)}
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                >
                  Download PDF
                </Button>
                <Link
                  href={`/verify-certificate/${encodeURIComponent(
                    cert.certificateNumber || cert.id
                  )}`}
                >
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                  >
                    Public Verification
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
