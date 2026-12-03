"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Upload,
} from "lucide-react";
import { fetchInternshipBySlug } from "@/services/publicService";
import {
  createDocument,
  getDocumentById,
  queryCollection,
  where,
} from "@/lib/firebase/firestore";
import { uploadFileToCloudflare } from "@/lib/storage/upload";
import { internshipApplicationSchema } from "@/lib/validations/schemas";
import { APPLICATION_STATUS } from "@/constants/enums";
import { useAuth } from "@/context/AuthContext";
import { formatDisplayDate } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Textarea from "@/components/common/Textarea";
import Badge from "@/components/common/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";
import { Skeleton } from "@/components/common/Skeleton";
import EmptyState from "@/components/common/EmptyState";

function InternshipDetailContent() {
  const { slug } = useParams();
  const router = useRouter();
  const { user, userProfile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [internship, setInternship] = useState(null);
  const [existingApplication, setExistingApplication] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [existingResumeUrl, setExistingResumeUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(internshipApplicationSchema),
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        let found = await fetchInternshipBySlug(slug);
        if (!found) {
          found = await getDocumentById("internships", slug);
        }
        if (!active) return;
        setInternship(found);

        if (user && found) {
          const [studentProf, apps] = await Promise.all([
            getDocumentById("studentProfiles", user.uid).catch(() => null),
            queryCollection("internshipApplications", [
              where("studentId", "==", user.uid),
              where("internshipId", "==", found.id),
            ]).catch(() => []),
          ]);

          if (!active) return;
          if (apps.length > 0) {
            setExistingApplication(apps[0]);
          }
          if (studentProf?.resumeURL) {
            setExistingResumeUrl(studentProf.resumeURL);
          }

          reset({
            fullName: userProfile?.fullName || user.displayName || "",
            email: userProfile?.email || user.email || "",
            phoneNumber: userProfile?.phoneNumber || user.phoneNumber || "",
            collegeName: studentProf?.collegeName || "",
            department: studentProf?.department || "",
            currentYear: studentProf?.currentYear || "",
            skills: Array.isArray(studentProf?.skills) ? studentProf.skills.join(", ") : "",
            additionalInfo: "",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug, user, userProfile, reset]);

  const onSubmit = async (values) => {
    if (!user) {
      toast.error("Please sign in before submitting an internship application.");
      router.push("/login");
      return;
    }
    if (!internship) return;

    setSubmitting(true);
    try {
      // Duplicate check right before submission
      const duplicateCheck = await queryCollection("internshipApplications", [
        where("studentId", "==", user.uid),
        where("internshipId", "==", internship.id),
      ]);
      if (duplicateCheck.length > 0) {
        setExistingApplication(duplicateCheck[0]);
        toast.error("You have already applied for this internship.");
        return;
      }

      let resumeURL = existingResumeUrl;
      if (resumeFile) {
        const uploaded = await uploadFileToCloudflare(resumeFile, {
          folder: "resumes",
          kind: "pdf",
        });
        resumeURL = uploaded.key; // Private R2 key resolved via /api/storage/signed-url
      }

      if (!resumeURL) {
        toast.error("Please upload your resume (PDF).");
        setSubmitting(false);
        return;
      }

      const appId = await createDocument("internshipApplications", {
        studentId: user.uid,
        internshipId: internship.id,
        internshipTitle: internship.title,
        organizationName: internship.organizationName || "Ezyknot",
        applicationData: {
          ...values,
          skills: values.skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        },
        resumeURL,
        status: APPLICATION_STATUS.SUBMITTED,
        remarks: "",
        submittedAt: new Date(),
      });

      setExistingApplication({
        id: appId,
        status: APPLICATION_STATUS.SUBMITTED,
        submittedAt: new Date(),
      });
      toast.success("Application submitted successfully!");
    } catch (err) {
      toast.error(err.message || "Unable to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-12 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!internship) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={Briefcase}
          title="Internship not found"
          description="This internship opportunity is unavailable or closed."
          action={
            <Link href="/internship">
              <Button variant="outline">Back to Internships</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10 md:py-14 space-y-8">
      <Link
        href="/internship"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>All Internships</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Details Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">{internship.workMode || "Remote"}</Badge>
              {internship.category && <Badge variant="neutral">{internship.category}</Badge>}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">{internship.title}</h1>
            <p className="text-base font-medium text-[var(--text-secondary)]">
              {internship.organizationName}
            </p>
            <div className="flex flex-wrap gap-5 pt-2 text-sm text-[var(--text-secondary)]">
              {internship.duration && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[var(--text-muted)]" />
                  {internship.duration}
                </span>
              )}
              {internship.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[var(--text-muted)]" />
                  {internship.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[var(--text-muted)]" />
                Apply by {formatDisplayDate(internship.applicationDeadline)}
              </span>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Internship Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-[var(--text-secondary)] leading-relaxed">
              <p className="whitespace-pre-line">{internship.description}</p>
              {internship.eligibility && (
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)] mb-1">Eligibility</h4>
                  <p>{internship.eligibility}</p>
                </div>
              )}
              {Array.isArray(internship.skills) && internship.skills.length > 0 && (
                <div>
                  <h4 className="font-semibold text-[var(--text-primary)] mb-2">
                    Required Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {internship.skills.map((skill, idx) => (
                      <Badge key={idx} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Application Column */}
        <div className="lg:col-span-5">
          <Card className="shadow-[var(--shadow-md)]">
            <CardHeader>
              <CardTitle>Apply for Internship</CardTitle>
              <CardDescription>
                {user
                  ? "Review your pre-filled profile information and attach your PDF resume."
                  : "Sign in to submit your application and track your status."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!user ? (
                <div className="space-y-4">
                  <p className="text-sm text-[var(--text-secondary)]">
                    Authentication is required so you can track application status and prevent
                    duplicate entries.
                  </p>
                  <Link href="/login" className="block">
                    <Button className="w-full" size="lg">
                      Sign In / Register to Apply
                    </Button>
                  </Link>
                </div>
              ) : existingApplication ? (
                <div className="rounded-[var(--radius-lg)] border border-emerald-200 bg-emerald-50 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Application Submitted</span>
                  </div>
                  <p className="text-sm text-emerald-900">
                    Current Status: <strong>{existingApplication.status}</strong>
                  </p>
                  <Link href="/student/internships" className="inline-block">
                    <Button size="sm" variant="outline">
                      Track in Student Dashboard
                    </Button>
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <Input
                    label="Student Name"
                    required
                    error={errors.fullName?.message}
                    {...register("fullName")}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="Email"
                      type="email"
                      required
                      error={errors.email?.message}
                      {...register("email")}
                    />
                    <Input
                      label="Mobile Number"
                      type="tel"
                      required
                      error={errors.phoneNumber?.message}
                      {...register("phoneNumber")}
                    />
                  </div>
                  <Input
                    label="College / University"
                    required
                    error={errors.collegeName?.message}
                    {...register("collegeName")}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      label="Course / Department"
                      required
                      error={errors.department?.message}
                      {...register("department")}
                    />
                    <Input
                      label="Current Year / Sem"
                      required
                      error={errors.currentYear?.message}
                      {...register("currentYear")}
                    />
                  </div>
                  <Input
                    label="Skills (comma separated)"
                    placeholder="React, Python, SQL"
                    required
                    error={errors.skills?.message}
                    {...register("skills")}
                  />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[var(--text-primary)]">
                      Resume (PDF, max 15 MB) <span className="text-[var(--status-danger)]">*</span>
                    </label>
                    <label className="flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--surface-background)] px-4 py-3 text-sm text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer">
                      <Upload className="h-4 w-4" />
                      <span className="truncate">
                        {resumeFile
                          ? resumeFile.name
                          : existingResumeUrl
                          ? "Using saved profile resume (click to replace)"
                          : "Choose PDF resume file"}
                      </span>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="sr-only"
                        onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                  <Textarea
                    label="Additional Information"
                    rows={3}
                    placeholder="Share portfolio links or relevant projects..."
                    {...register("additionalInfo")}
                  />
                  <Button type="submit" className="w-full" size="lg" loading={submitting}>
                    Submit Application
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function InternshipDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12 space-y-6">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-72 w-full" />
        </div>
      }
    >
      <InternshipDetailContent />
    </Suspense>
  );
}
