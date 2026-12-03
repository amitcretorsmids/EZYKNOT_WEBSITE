"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Briefcase,
  ClipboardList,
  FolderTree,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { getAuthBearerToken } from "@/lib/firebase/auth";
import { formatDisplayDate } from "@/lib/utils/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadAnalytics() {
      try {
        const token = await getAuthBearerToken();
        const res = await fetch("/api/admin/analytics", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load dashboard.");
        if (active) setData(json);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAnalytics();
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats || {};
  const chartData = [
    { name: "Students", count: stats.totalStudents || 0 },
    { name: "Courses", count: stats.totalCourses || 0 },
    { name: "Categories", count: stats.totalCategories || 0 },
    { name: "Internships", count: stats.totalInternships || 0 },
    { name: "Applications", count: stats.totalApplications || 0 },
    { name: "Certificates", count: stats.totalCertificates || 0 },
  ];

  const kpis = [
    { label: "Total Students", value: stats.totalStudents ?? 0, icon: Users },
    { label: "Total Courses", value: stats.totalCourses ?? 0, icon: BookOpen },
    { label: "Total Categories", value: stats.totalCategories ?? 0, icon: FolderTree },
    { label: "Total Internships", value: stats.totalInternships ?? 0, icon: Briefcase },
    { label: "Applications", value: stats.totalApplications ?? 0, icon: ClipboardList },
    { label: "Certificates", value: stats.totalCertificates ?? 0, icon: Award },
    {
      label: "Verified Active",
      value: stats.totalVerifiedCertificates ?? 0,
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Admin Overview
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Real-time metrics fetched from Cloud Firestore and Firebase Admin SDK.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/courses">
            <Button size="sm">Manage Courses</Button>
          </Link>
          <Link href="/admin/certificates">
            <Button size="sm" variant="outline">Issue Certificate</Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-7 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span className="text-xs font-medium truncate">{item.label}</span>
                  <Icon className="h-4 w-4 shrink-0" />
                </div>
                <p className="text-2xl font-extrabold text-[var(--text-primary)]">
                  {loading ? "—" : item.value}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Analytics Chart + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">Platform Entity Distribution</CardTitle>
            <CardDescription>Live record counts across core Firestore collections</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#ff6a00" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">Recent Admin Activity Logs</CardTitle>
            <CardDescription>Audited server actions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(data?.recentActivities || []).length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No admin actions recorded yet.</p>
            ) : (
              data.recentActivities.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{log.action}</p>
                    <p className="text-[var(--text-muted)]">
                      {log.entity} {log.entityId ? `• ${log.entityId}` : ""}
                    </p>
                  </div>
                  <span className="text-[var(--text-muted)] shrink-0">
                    {formatDisplayDate(log.timestamp)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Students & Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Student Registrations</CardTitle>
            <Link href="/admin/students" className="text-xs font-semibold hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {(data?.recentStudents || []).length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No students registered yet.</p>
            ) : (
              data.recentStudents.map((stu) => (
                <div
                  key={stu.id}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold">{stu.fullName}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {stu.phoneNumber || stu.email}
                    </p>
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">
                    {formatDisplayDate(stu.createdAt)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Internship Applications</CardTitle>
            <Link href="/admin/applications" className="text-xs font-semibold hover:underline">
              Review All
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {(data?.recentApplications || []).length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No applications submitted yet.</p>
            ) : (
              data.recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold">{app.applicationData?.fullName || "Applicant"}</p>
                    <p className="text-xs text-[var(--text-muted)]">{app.internshipTitle}</p>
                  </div>
                  <Badge variant="outline">{app.status}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
