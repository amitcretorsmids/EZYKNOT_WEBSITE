"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  GraduationCap,
  TrendingUp,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDocumentById, queryCollection, where, orderBy, limit } from "@/lib/firebase/firestore";
import { fetchPublishedInternships, fetchPublishedAcademicResources } from "@/services/publicService";
import { PUBLISH_STATUS } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";

export default function StudentDashboardPage() {
  const { user, userProfile } = useAuth();
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [internships, setInternships] = useState([]);
  const [academics, setAcademics] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      try {
        const [prof, apps, certs, ints, acad, notifs] = await Promise.all([
          getDocumentById("studentProfiles", user.uid).catch(() => null),
          queryCollection("internshipApplications", [
            where("studentId", "==", user.uid),
            orderBy("submittedAt", "desc"),
          ]).catch(() => []),
          queryCollection("certificates", [
            where("studentId", "==", user.uid),
            orderBy("issueDate", "desc"),
          ]).catch(() => []),
          fetchPublishedInternships().catch(() => []),
          fetchPublishedAcademicResources().catch(() => []),
          queryCollection("notifications", [
            where("status", "==", PUBLISH_STATUS.PUBLISHED),
            orderBy("createdAt", "desc"),
            limit(5),
          ]).catch(() => []),
        ]);
        if (!active) return;
        setProfile(prof);
        setApplications(apps);
        setCertificates(certs);
        setInternships(ints.slice(0, 3));
        setAcademics(acad.slice(0, 4));
        setAnnouncements(notifs);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const enrolledCount = profile?.enrolledCourseIds?.length || 0;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome back, {userProfile?.fullName || user?.displayName || "Student"}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Student ID: <span className="font-mono font-semibold">{profile?.studentId || "—"}</span>
            {profile?.collegeName ? ` • ${profile.collegeName}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/student/profile">
            <Button variant="outline" size="sm" leftIcon={<User className="h-4 w-4" />}>
              Update Profile
            </Button>
          </Link>
          <Link href="/student/rank-predictor">
            <Button size="sm" leftIcon={<TrendingUp className="h-4 w-4" />}>
              Rank Predictor
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Enrolled Courses</p>
              <p className="mt-1 text-2xl font-extrabold">{enrolledCount}</p>
            </div>
            <BookOpen className="h-7 w-7 text-[var(--text-muted)]" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Internship Applications</p>
              <p className="mt-1 text-2xl font-extrabold">{applications.length}</p>
            </div>
            <Briefcase className="h-7 w-7 text-[var(--text-muted)]" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Issued Certificates</p>
              <p className="mt-1 text-2xl font-extrabold">{certificates.length}</p>
            </div>
            <Award className="h-7 w-7 text-[var(--text-muted)]" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)]">Open Internships</p>
              <p className="mt-1 text-2xl font-extrabold">{internships.length}</p>
            </div>
            <GraduationCap className="h-7 w-7 text-[var(--text-muted)]" />
          </CardContent>
        </Card>
      </div>

      {/* Announcements & Application Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Internship Applications</CardTitle>
              <CardDescription>Live status updates from Ezyknot review team</CardDescription>
            </div>
            <Link href="/student/internships" className="text-xs font-semibold hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-[var(--text-muted)]">Loading applications...</p>
            ) : applications.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No applications submitted yet"
                description="Explore open internships and submit your profile."
                action={
                  <Link href="/internship">
                    <Button size="sm" variant="outline">Browse Internships</Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {applications.slice(0, 4).map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold">{app.internshipTitle}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        Submitted {formatDisplayDate(app.submittedAt)}
                      </p>
                    </div>
                    <Badge variant="outline">{app.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="h-4 w-4" />
                <span>Important Announcements & Academic Updates</span>
              </CardTitle>
              <CardDescription>Notices published by administrators</CardDescription>
            </div>
            <Link href="/student/academics" className="text-xs font-semibold hover:underline">
              Academics
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {announcements.length === 0 && academics.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No active announcements right now.
              </p>
            ) : (
              <>
                {announcements.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3.5"
                  >
                    <p className="text-sm font-semibold">{n.title}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{n.message}</p>
                  </div>
                ))}
                {academics.slice(0, 2).map((res) => (
                  <div
                    key={res.id}
                    className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">{res.title}</p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {res.type} • {formatDisplayDate(res.publicationDate)}
                      </p>
                    </div>
                    <Link href="/student/academics">
                      <Button size="sm" variant="ghost">Open</Button>
                    </Link>
                  </div>
                ))}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
