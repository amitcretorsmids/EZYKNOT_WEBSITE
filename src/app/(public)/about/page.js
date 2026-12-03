"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, GraduationCap, Briefcase, Award } from "lucide-react";
import { fetchWebsiteSettings } from "@/services/publicService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/Card";
import Button from "@/components/common/Button";

export default function AboutPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    fetchWebsiteSettings()
      .then((doc) => setSettings(doc))
      .catch(() => {});
  }, []);

  const about = settings?.about || {};

  return (
    <div className="container-page py-12 md:py-16 space-y-10">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {about.title || "About Ezyknot"}
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
          {about.mission ||
            "Ezyknot is a modern, unified education platform built to equip students with structured courses, hands-on internships, academic study resources, verifiable digital certificates, and transparent admission insights."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card>
          <CardHeader>
            <GraduationCap className="h-6 w-6 mb-2 text-[var(--brand-primary)]" />
            <CardTitle className="text-base">Academic Excellence</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[var(--text-secondary)]">
            Structured syllabus, PYQs, exam updates, and study resources in one accessible portal.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Briefcase className="h-6 w-6 mb-2 text-[var(--brand-primary)]" />
            <CardTitle className="text-base">Internship Pathways</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[var(--text-secondary)]">
            Direct internship applications with transparent review and status tracking.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Award className="h-6 w-6 mb-2 text-[var(--brand-primary)]" />
            <CardTitle className="text-base">Authentic Credentials</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[var(--text-secondary)]">
            Every certificate receives a unique server-side number and scannable QR verification URL.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <ShieldCheck className="h-6 w-6 mb-2 text-[var(--brand-primary)]" />
            <CardTitle className="text-base">Security First</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-[var(--text-secondary)]">
            OTP-verified onboarding, role-protected administration, and strict data isolation.
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/courses">
          <Button>Explore Courses</Button>
        </Link>
        <Link href="/contact">
          <Button variant="outline">Contact Team</Button>
        </Link>
      </div>
    </div>
  );
}
