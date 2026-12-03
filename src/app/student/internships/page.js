"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Briefcase, Download } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { queryCollection, where, orderBy } from "@/lib/firebase/firestore";
import { getAuthorizedDownloadUrl } from "@/lib/storage/upload";
import { formatDisplayDate } from "@/lib/utils/format";
import { APPLICATION_STATUS } from "@/constants/enums";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import { Card, CardContent } from "@/components/common/Card";
import EmptyState from "@/components/common/EmptyState";

export default function StudentInternshipsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    queryCollection("internshipApplications", [
      where("studentId", "==", user.uid),
      orderBy("submittedAt", "desc"),
    ])
      .then((list) => {
        if (active) setApplications(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const getStatusVariant = (status) => {
    if (status === APPLICATION_STATUS.SELECTED) return "success";
    if (status === APPLICATION_STATUS.SHORTLISTED) return "info";
    if (status === APPLICATION_STATUS.UNDER_REVIEW) return "warning";
    if (status === APPLICATION_STATUS.REJECTED) return "danger";
    return "neutral";
  };

  const handleOpenResume = async (keyOrUrl) => {
    try {
      if (keyOrUrl.startsWith("http")) {
        window.open(keyOrUrl, "_blank", "noopener,noreferrer");
        return;
      }
      const signed = await getAuthorizedDownloadUrl(keyOrUrl);
      window.open(signed, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Internship Applications</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Track submitted applications and review status updates.
          </p>
        </div>
        <Link href="/internship">
          <Button variant="outline">Explore Internships</Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading applications...</p>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No internship applications yet"
          description="Apply to open internships from the Internships portal to track your status here."
          action={
            <Link href="/internship">
              <Button>Browse Internships</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app.id}>
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold">{app.internshipTitle}</h2>
                    <Badge variant={getStatusVariant(app.status)}>{app.status}</Badge>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">{app.organizationName}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Submitted: {formatDisplayDate(app.submittedAt)} • Last Updated:{" "}
                    {formatDisplayDate(app.updatedAt || app.submittedAt)}
                  </p>
                  {app.remarks && (
                    <p className="text-xs rounded-[var(--radius-sm)] bg-[var(--surface-muted)] px-3 py-1.5 text-[var(--text-secondary)] mt-2">
                      Note: {app.remarks}
                    </p>
                  )}
                </div>

                {app.resumeURL && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenResume(app.resumeURL)}
                    leftIcon={<Download className="h-3.5 w-3.5" />}
                  >
                    View Resume
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
