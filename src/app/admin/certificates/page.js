"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Award, Ban, Download, Pencil, Plus, RefreshCw, Save, Search } from "lucide-react";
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
import InternshipCertificateTemplate from "@/components/certificates/InternshipCertificateTemplate";
import { downloadInternshipCertificatePdf } from "@/lib/certificates/generateInternshipPdf";

export default function AdminCertificatesPage() {
  const {
    paginatedItems,
    loading,
    search,
    setSearch,
    createItem,
    updateItem,
    refresh,
  } = useAdminCollection("certificates", {
    searchFields: ["certificateNumber", "studentName", "courseName", "domain"],
  });

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [savingCustom, setSavingCustom] = useState(false);
  const [editingCertDocId, setEditingCertDocId] = useState(null);

  const [form, setForm] = useState({
    studentId: "",
    studentName: "",
    courseId: "",
    courseName: "",
    organizationName: "Ezyknot",
    signatoryName: "Director, Ezyknot",
    completionDate: new Date().toISOString().slice(0, 10),
  });

  const [editableCert, setEditableCert] = useState({
    certificateNumber: "EKC/ANU1407",
    studentName: "Anushka Verma",
    degree: "BBA",
    domain: "HR Intern",
    fieldDomain: "Human Resource",
    trainingMode: "Offline",
    startDate: "14 July 2026",
    endDate: "14 September 2026",
    duration: "14 July 2026 – 14 Sept 2026",
    period: "14 Jul 2026 — 14 Sept 2026",
    issueDateLabel: "12 Sept 2026",
    attendance: "99%",
    performance: "97 %",
    generatedBy: "EzyKnot Careers Pvt. Ltd",
    lastUpdated: "12 Sept 2026",
    orgRefId: "CORPORATE6a86acce224411787210958",
    directorName: "Kumar Shubham",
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
                        href={`/verify-certificate?id=${encodeURIComponent(certNum)}`}
                        className="hover:underline"
                      >
                        {certNum}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium">{cert.studentName}</td>
                    <td className="px-4 py-3 text-xs">{cert.courseName || cert.domain}</td>
                    <td className="px-4 py-3 text-xs">{cert.issueDateLabel || formatDisplayDate(cert.issueDate)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={isRevoked ? "danger" : "success"}>{cert.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Edit Certificate"
                          onClick={() => {
                            setEditingCertDocId(cert.id);
                            setEditableCert({
                              certificateNumber: certNum,
                              studentName: cert.studentName || "",
                              degree: cert.degree || "BBA",
                              domain: cert.domain || cert.courseName || "",
                              fieldDomain: cert.fieldDomain || cert.domain || cert.courseName || "",
                              trainingMode: cert.trainingMode || "Offline",
                              startDate: cert.startDate || "",
                              endDate: cert.endDate || "",
                              duration: cert.duration || "",
                              period: cert.period || cert.duration || "",
                              issueDateLabel: cert.issueDateLabel || "",
                              attendance: cert.attendance || "99%",
                              performance: cert.performance || "97 %",
                              generatedBy: cert.generatedBy || cert.organizationName || "EzyKnot Careers Pvt. Ltd",
                              lastUpdated: cert.lastUpdated || cert.issueDateLabel || "",
                              orgRefId: cert.orgRefId || "CORPORATE6a86acce224411787210958",
                              directorName: cert.directorName || "Kumar Shubham",
                            });
                            toast.success(`Loaded ${certNum} into editor below.`);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Download PDF"
                          onClick={() =>
                            cert.pdfURL ? handleDownload(cert) : downloadInternshipCertificatePdf(cert)
                          }
                        >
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

      {/* Editable Internship Certificate Studio */}
      <Card className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Editable Internship Certificate Builder
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Edit all fields below and save to the <code>certificates</code> collection. The QR code automatically encodes{" "}
              <code>https://ezyknotcareers.com/verify-certificate?id=...</code> for instant verification.
            </p>
          </div>
          {editingCertDocId && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditingCertDocId(null)}
            >
              New Certificate Mode
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input
            label="Certificate ID"
            value={editableCert.certificateNumber}
            onChange={(e) =>
              setEditableCert({ ...editableCert, certificateNumber: e.target.value.toUpperCase() })
            }
          />
          <Input
            label="Student Name"
            value={editableCert.studentName}
            onChange={(e) => setEditableCert({ ...editableCert, studentName: e.target.value })}
          />
          <Input
            label="Degree / Course"
            value={editableCert.degree}
            onChange={(e) => setEditableCert({ ...editableCert, degree: e.target.value })}
          />
          <Input
            label="Domain (on PDF)"
            value={editableCert.domain}
            onChange={(e) => setEditableCert({ ...editableCert, domain: e.target.value })}
          />
          <Input
            label="Field / Domain (Summary Card)"
            value={editableCert.fieldDomain}
            onChange={(e) => setEditableCert({ ...editableCert, fieldDomain: e.target.value })}
          />
          <Select
            label="Training Mode"
            value={editableCert.trainingMode}
            onChange={(e) => setEditableCert({ ...editableCert, trainingMode: e.target.value })}
            options={["Offline", "Online", "Hybrid"]}
          />
          <Input
            label="Start Date"
            value={editableCert.startDate}
            onChange={(e) => setEditableCert({ ...editableCert, startDate: e.target.value })}
          />
          <Input
            label="End Date"
            value={editableCert.endDate}
            onChange={(e) => setEditableCert({ ...editableCert, endDate: e.target.value })}
          />
          <Input
            label="Duration (on PDF)"
            value={editableCert.duration}
            onChange={(e) => setEditableCert({ ...editableCert, duration: e.target.value })}
          />
          <Input
            label="Period (Summary Card)"
            value={editableCert.period}
            onChange={(e) => setEditableCert({ ...editableCert, period: e.target.value })}
          />
          <Input
            label="Issue Date"
            value={editableCert.issueDateLabel}
            onChange={(e) =>
              setEditableCert({
                ...editableCert,
                issueDateLabel: e.target.value,
                lastUpdated: e.target.value,
              })
            }
          />
          <Input
            label="Attendance"
            value={editableCert.attendance}
            onChange={(e) => setEditableCert({ ...editableCert, attendance: e.target.value })}
          />
          <Input
            label="Performance"
            value={editableCert.performance}
            onChange={(e) => setEditableCert({ ...editableCert, performance: e.target.value })}
          />
          <Input
            label="Org. Ref. Id"
            value={editableCert.orgRefId}
            onChange={(e) => setEditableCert({ ...editableCert, orgRefId: e.target.value })}
          />
          <Input
            label="Director Name"
            value={editableCert.directorName}
            onChange={(e) => setEditableCert({ ...editableCert, directorName: e.target.value })}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            loading={savingCustom}
            leftIcon={<Save className="h-4 w-4" />}
            onClick={async () => {
              if (!editableCert.certificateNumber.trim() || !editableCert.studentName.trim()) {
                return toast.error("Certificate ID and Student Name are required.");
              }
              setSavingCustom(true);
              try {
                const payload = {
                  ...editableCert,
                  certificateNumber: editableCert.certificateNumber.trim().toUpperCase(),
                  courseName: editableCert.domain.trim(),
                  organizationName: editableCert.generatedBy || "EzyKnot Careers Pvt. Ltd",
                  issueDate: new Date().toISOString(),
                  status: CERTIFICATE_STATUS.VALID,
                };
                if (editingCertDocId) {
                  await updateItem(editingCertDocId, payload);
                  toast.success(`Updated certificate ${payload.certificateNumber} in database!`);
                } else {
                  await createItem(payload);
                  toast.success(`Saved certificate ${payload.certificateNumber} to certificates collection!`);
                }
                refresh();
              } catch (err) {
                toast.error(err.message || "Unable to save certificate.");
              } finally {
                setSavingCustom(false);
              }
            }}
          >
            {editingCertDocId ? "Update Certificate in Collection" : "Save to Certificates Collection"}
          </Button>
        </div>

        <InternshipCertificateTemplate certificate={editableCert} />
      </Card>
    </div>
  );
}
