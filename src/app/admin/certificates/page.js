"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Award, Ban, Download, Plus, RefreshCw, Search } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { getAuthBearerToken } from "@/lib/firebase/auth";
import { queryCollection } from "@/lib/firebase/firestore";
import { getAuthorizedDownloadUrl } from "@/lib/storage/upload";
import { CERTIFICATE_STATUS } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Badge from "@/components/common/Badge";
import Modal from "@/components/common/Modal";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

export default function AdminCertificatesPage() {
  const {
    paginatedItems,
    loading,
    search,
    setSearch,
    refresh,
  } = useAdminCollection("certificates", {
    searchFields: ["certificateNumber", "studentName", "courseName"],
  });

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [form, setForm] = useState({
    studentId: "",
    studentName: "",
    courseId: "",
    courseName: "",
    organizationName: "Ezyknot",
    signatoryName: "Director, Ezyknot",
    completionDate: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    Promise.all([
      queryCollection("users").catch(() => []),
      queryCollection("courses").catch(() => []),
    ]).then(([u, c]) => {
      setStudents(u);
      setCourses(c);
    });
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.studentName.trim() || !form.courseName.trim()) {
      toast.error("Student name and course name are required.");
      return;
    }
    setGenerating(true);
    try {
      const token = await getAuthBearerToken();
      const res = await fetch("/api/certificates/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Certificate generation failed.");

      toast.success(`Certificate ${data.certificate.certificateNumber} generated!`);
      if (data.pdfBase64) {
        const link = document.createElement("a");
        link.href = `data:application/pdf;base64,${data.pdfBase64}`;
        link.download = `${data.certificate.certificateNumber}.pdf`;
        link.click();
      }
      setModalOpen(false);
      await refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusChange = async (certNumber, action) => {
    const reason =
      action === "revoke" ? window.prompt("Reason for revoking certificate:") || "Revoked" : "";
    try {
      const token = await getAuthBearerToken();
      const res = await fetch("/api/certificates/revoke", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ certificateNumber: certNumber, action, reason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed.");
      toast.success(`Certificate ${action === "revoke" ? "revoked" : "reissued"}.`);
      await refresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDownload = async (cert) => {
    try {
      if (cert.certificateKey) {
        const url = await getAuthorizedDownloadUrl(cert.certificateKey);
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
      toast.error("No PDF stored in R2 for this certificate (check R2 config).");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Certificate Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Generate server-verified PDF certificates with unique numbers and QR verification links.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
          Generate Certificate
        </Button>
      </div>

      <Input
        placeholder="Search by certificate number, student, or course..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading certificates...</p>
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates issued yet"
          description="Generate authorized certificates for completed students."
          action={<Button onClick={() => setModalOpen(true)}>Generate Certificate</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Certificate ID</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Issued</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {paginatedItems.map((cert) => {
                const certNum = cert.certificateNumber || cert.id;
                const isRevoked = cert.status === CERTIFICATE_STATUS.REVOKED;
                return (
                  <tr key={cert.id}>
                    <td className="px-4 py-3 font-mono text-xs font-bold">
                      <Link
                        href={`/verify-certificate/${encodeURIComponent(certNum)}`}
                        className="hover:underline"
                      >
                        {certNum}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium">{cert.studentName}</td>
                    <td className="px-4 py-3 text-xs">{cert.courseName}</td>
                    <td className="px-4 py-3 text-xs">{formatDisplayDate(cert.issueDate)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={isRevoked ? "danger" : "success"}>{cert.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button size="sm" variant="ghost" onClick={() => handleDownload(cert)}>
                          <Download className="h-4 w-4" />
                        </Button>
                        {isRevoked ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusChange(certNum, "reissue")}
                            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                          >
                            Reissue
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-[var(--status-danger)]"
                            onClick={() => handleStatusChange(certNum, "revoke")}
                            leftIcon={<Ban className="h-3.5 w-3.5" />}
                          >
                            Revoke
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Generate Verified Certificate"
        description="Creates an atomic unique Certificate Number, embeds a verification QR code, generates a PDF, and saves to R2 & Firestore."
      >
        <form onSubmit={handleGenerate} className="space-y-4">
          <Select
            label="Select Registered Student (Optional)"
            value={form.studentId}
            onChange={(e) => {
              const s = students.find((u) => u.uid === e.target.value || u.id === e.target.value);
              setForm((prev) => ({
                ...prev,
                studentId: e.target.value,
                studentName: s?.fullName || prev.studentName,
              }));
            }}
            options={students.map((s) => ({
              value: s.uid || s.id,
              label: `${s.fullName || "Student"} (${s.phoneNumber || s.email || s.id})`,
            }))}
          />
          <Input
            label="Student Name on Certificate"
            required
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
          />
          <Select
            label="Select Course (Optional)"
            value={form.courseId}
            onChange={(e) => {
              const c = courses.find((item) => item.id === e.target.value);
              setForm((prev) => ({
                ...prev,
                courseId: e.target.value,
                courseName: c?.title || prev.courseName,
              }));
            }}
            options={courses.map((c) => ({ value: c.id, label: c.title }))}
          />
          <Input
            label="Course Name on Certificate"
            required
            value={form.courseName}
            onChange={(e) => setForm({ ...form, courseName: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Organization Name"
              value={form.organizationName}
              onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
            />
            <Input
              label="Authorized Signatory"
              value={form.signatoryName}
              onChange={(e) => setForm({ ...form, signatoryName: e.target.value })}
            />
          </div>
          <Input
            label="Completion Date"
            type="date"
            value={form.completionDate}
            onChange={(e) => setForm({ ...form, completionDate: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={generating}>
              Generate & Issue PDF
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
