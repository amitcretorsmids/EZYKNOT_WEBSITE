"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Download, FileDown, Pencil, Search } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { getAuthorizedDownloadUrl } from "@/lib/storage/upload";
import { APPLICATION_STATUS_LIST } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Textarea from "@/components/common/Textarea";
import Badge from "@/components/common/Badge";
import Modal from "@/components/common/Modal";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

export default function AdminApplicationsPage() {
  const {
    filteredItems,
    paginatedItems,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    updateItem,
  } = useAdminCollection("internshipApplications", {
    searchFields: ["internshipTitle", "organizationName"],
  });

  const [reviewTarget, setReviewTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState("");
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  const openReview = (app) => {
    setReviewTarget(app);
    setNextStatus(app.status || "Submitted");
    setRemarks(app.remarks || "");
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSaving(true);
    try {
      await updateItem(reviewTarget.id, {
        status: nextStatus,
        remarks: remarks.trim(),
      });
      toast.success("Application status updated.");
      setReviewTarget(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadResume = async (keyOrUrl) => {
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

  const handleExportCsv = () => {
    const headers = [
      "Application ID",
      "Internship",
      "Student Name",
      "Email",
      "Phone",
      "College",
      "Department",
      "Year",
      "Status",
      "Submitted Date",
    ];
    const rows = filteredItems.map((app) => [
      app.id,
      app.internshipTitle || "",
      app.applicationData?.fullName || "",
      app.applicationData?.email || "",
      app.applicationData?.phoneNumber || "",
      app.applicationData?.collegeName || "",
      app.applicationData?.department || "",
      app.applicationData?.currentYear || "",
      app.status || "",
      formatDisplayDate(app.submittedAt),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ezyknot-internship-applications.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Internship Applications</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Review applicants, download resumes securely from R2, update statuses, and export CSVs.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleExportCsv}
          disabled={filteredItems.length === 0}
          leftIcon={<FileDown className="h-4 w-4" />}
        >
          Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search by internship..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <Select
          placeholder="All Statuses"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={APPLICATION_STATUS_LIST}
        />
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading applications...</p>
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          title="No applications submitted yet"
          description="Student internship submissions appear here for review."
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Internship</th>
                <th className="px-4 py-3">College / Dept</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {paginatedItems.map((app) => (
                <tr key={app.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{app.applicationData?.fullName || "Student"}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {app.applicationData?.email} • {app.applicationData?.phoneNumber}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{app.internshipTitle}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {formatDisplayDate(app.submittedAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {app.applicationData?.collegeName} ({app.applicationData?.department})
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{app.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      {app.resumeURL && (
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Download Resume"
                          onClick={() => handleDownloadResume(app.resumeURL)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => openReview(app)}>
                        <Pencil className="h-3.5 w-3.5" />
                        Review
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Review Internship Application"
      >
        <form onSubmit={handleSaveReview} className="space-y-4">
          <div className="rounded-[var(--radius-md)] bg-[var(--surface-muted)]/60 p-3.5 text-xs space-y-1">
            <p className="font-semibold text-sm">{reviewTarget?.applicationData?.fullName}</p>
            <p>Applied for: {reviewTarget?.internshipTitle}</p>
            <p>
              Skills:{" "}
              {Array.isArray(reviewTarget?.applicationData?.skills)
                ? reviewTarget.applicationData.skills.join(", ")
                : reviewTarget?.applicationData?.skills}
            </p>
          </div>
          <Select
            label="Application Status"
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value)}
            options={APPLICATION_STATUS_LIST}
            placeholder=""
          />
          <Textarea
            label="Internal / Applicant Remarks"
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Update Application
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
