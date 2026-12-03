"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Upload, Save, Download } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDocumentById, updateDocument, createDocument } from "@/lib/firebase/firestore";
import { uploadFileToCloudflare, getAuthorizedDownloadUrl } from "@/lib/storage/upload";
import { studentProfileSchema } from "@/lib/validations/schemas";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";

export default function StudentProfilePage() {
  const { user, userProfile, refreshProfile } = useAuth();
  const [profileDoc, setProfileDoc] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(studentProfileSchema),
  });

  useEffect(() => {
    if (!user) return;
    let active = true;
    getDocumentById("studentProfiles", user.uid)
      .then((doc) => {
        if (!active) return;
        setProfileDoc(doc);
        reset({
          fullName: userProfile?.fullName || user.displayName || "",
          email: userProfile?.email || user.email || "",
          collegeName: doc?.collegeName || "",
          department: doc?.department || "",
          currentYear: doc?.currentYear || "",
          university: doc?.academicDetails?.university || "",
          enrollmentNumber: doc?.academicDetails?.enrollmentNumber || "",
          cgpa: doc?.academicDetails?.cgpa || "",
          passingYear: doc?.academicDetails?.passingYear || "",
          skills: Array.isArray(doc?.skills) ? doc.skills.join(", ") : "",
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, userProfile, reset]);

  const onSave = async (values) => {
    if (!user) return;
    setSaving(true);
    try {
      await updateDocument("users", user.uid, {
        fullName: values.fullName,
        email: values.email || "",
      });

      const payload = {
        uid: user.uid,
        collegeName: values.collegeName || "",
        department: values.department || "",
        currentYear: values.currentYear || "",
        academicDetails: {
          university: values.university || "",
          enrollmentNumber: values.enrollmentNumber || "",
          cgpa: values.cgpa || "",
          passingYear: values.passingYear || "",
        },
        skills: (values.skills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (profileDoc) {
        await updateDocument("studentProfiles", user.uid, payload);
      } else {
        await createDocument(
          "studentProfiles",
          {
            ...payload,
            studentId: `EZY-${user.uid.slice(0, 6).toUpperCase()}`,
            enrolledCourseIds: [],
          },
          user.uid
        );
      }
      await refreshProfile();
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingAvatar(true);
    try {
      const uploaded = await uploadFileToCloudflare(file, {
        folder: "avatars",
        kind: "image",
      });
      await updateDocument("users", user.uid, { photoURL: uploaded.url });
      await refreshProfile();
      toast.success("Profile photo uploaded to Cloudflare R2!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingResume(true);
    try {
      const uploaded = await uploadFileToCloudflare(file, {
        folder: "resumes",
        kind: "pdf",
      });
      await updateDocument("studentProfiles", user.uid, { resumeURL: uploaded.key });
      setProfileDoc((prev) => ({ ...(prev || {}), resumeURL: uploaded.key }));
      toast.success("Resume uploaded securely to Cloudflare R2!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingResume(false);
    }
  };

  const handleViewResume = async () => {
    if (!profileDoc?.resumeURL) return;
    try {
      const url = await getAuthorizedDownloadUrl(profileDoc.resumeURL);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Student Profile</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage personal details, academic background, and your resume for instant internship
          applications.
        </p>
      </div>

      {/* Avatar & Resume Uploads */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt="Avatar"
                className="h-12 w-12 rounded-full object-cover border border-[var(--border-default)]"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-muted)] font-bold">
                {(userProfile?.fullName || "S").charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-sm font-semibold">Profile Photo</p>
              <p className="text-xs text-[var(--text-muted)]">JPEG/PNG/WebP up to 5 MB</p>
            </div>
          </div>
          <label className="cursor-pointer">
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-muted)]">
              <Upload className="h-3.5 w-3.5" />
              {uploadingAvatar ? "Uploading..." : "Upload"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleAvatarUpload}
            />
          </label>
        </Card>

        <Card className="p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Default Resume (PDF)</p>
            <p className="text-xs text-[var(--text-muted)]">
              {profileDoc?.resumeURL ? "Resume uploaded" : "No resume uploaded yet"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {profileDoc?.resumeURL && (
              <Button size="sm" variant="ghost" onClick={handleViewResume}>
                <Download className="h-3.5 w-3.5" />
              </Button>
            )}
            <label className="cursor-pointer">
              <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-muted)]">
                <Upload className="h-3.5 w-3.5" />
                {uploadingResume ? "Uploading..." : "Upload PDF"}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={handleResumeUpload}
              />
            </label>
          </div>
        </Card>
      </div>

      {/* Main Form */}
      <Card>
        <CardHeader>
          <CardTitle>Personal & Academic Details</CardTitle>
          <CardDescription>
            Verified Mobile: {userProfile?.phoneNumber || user?.phoneNumber || "—"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSave)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                error={errors.fullName?.message}
                {...register("fullName")}
              />
              <Input
                label="Email Address"
                type="email"
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="College / Institute Name" {...register("collegeName")} />
              <Input label="University" {...register("university")} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input label="Department / Branch" {...register("department")} />
              <Input label="Current Year / Sem" {...register("currentYear")} />
              <Input label="Passing Year" {...register("passingYear")} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Enrollment / Registration No." {...register("enrollmentNumber")} />
              <Input label="Current CGPA / Percentage" {...register("cgpa")} />
            </div>

            <Input
              label="Skills (comma separated)"
              placeholder="JavaScript, React, Python, CAD"
              {...register("skills")}
            />

            <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
              Save Profile Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
