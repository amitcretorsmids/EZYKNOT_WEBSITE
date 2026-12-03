"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  GraduationCap,
  Monitor,
  UserCheck,
  BookOpen,
} from "lucide-react";
import { fetchCourseBySlug } from "@/services/publicService";
import { getDocumentById, updateDocument } from "@/lib/firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { formatCurrencyINR } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Badge from "@/components/common/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/Card";
import { Skeleton } from "@/components/common/Skeleton";
import EmptyState from "@/components/common/EmptyState";

function CourseDetailContent() {
  const { slug } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        let found = await fetchCourseBySlug(slug);
        if (!found) {
          found = await getDocumentById("courses", slug);
        }
        if (!active) return;
        setCourse(found);

        if (user && found) {
          const profile = await getDocumentById("studentProfiles", user.uid);
          if (active && profile?.enrolledCourseIds?.includes(found.id)) {
            setEnrolled(true);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug, user]);

  const handleEnroll = async () => {
    if (!user) {
      toast("Please sign in to enroll in this course.");
      router.push("/login");
      return;
    }
    if (!course) return;
    setEnrolling(true);
    try {
      const profile = await getDocumentById("studentProfiles", user.uid);
      const currentIds = Array.isArray(profile?.enrolledCourseIds)
        ? profile.enrolledCourseIds
        : [];
      if (!currentIds.includes(course.id)) {
        await updateDocument("studentProfiles", user.uid, {
          enrolledCourseIds: [...currentIds, course.id],
        });
      }
      setEnrolled(true);
      toast.success("Successfully enrolled in course!");
    } catch (err) {
      toast.error(err.message || "Enrollment failed.");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-12 space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={BookOpen}
          title="Course not found"
          description="This course may have been unpublished or removed."
          action={
            <Link href="/courses">
              <Button variant="outline">Back to Courses</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const hasDiscount =
    typeof course.discountedPrice === "number" &&
    course.discountedPrice >= 0 &&
    course.discountedPrice < Number(course.price || 0);

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "curriculum", label: "Curriculum" },
    { id: "outcomes", label: "Outcomes" },
    { id: "instructor", label: "Instructor" },
    { id: "faqs", label: "FAQs" },
  ];

  return (
    <div>
      {/* Dark Contrasting Program Banner (Intellipaat style) */}
      <section className="hero-gradient text-white">
        <div className="container-page py-10 md:py-14">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/75 hover:text-white mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Courses</span>
          </Link>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap gap-2">
                {course.categoryName && (
                  <Badge className="bg-white/15 text-white border-white/20">
                    {course.categoryName}
                  </Badge>
                )}
                {course.level && (
                  <Badge className="bg-white/10 text-white border-white/15">{course.level}</Badge>
                )}
                {course.type && (
                  <Badge className="bg-white/10 text-white border-white/15">{course.type}</Badge>
                )}
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {course.title}
              </h1>
              <p className="text-base text-white/80 leading-relaxed max-w-2xl">
                {course.shortDescription}
              </p>

              <div className="flex flex-wrap gap-5 pt-2 text-sm text-white/80">
                {course.duration && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-white/60" />
                    Duration: {course.duration}
                  </span>
                )}
                {course.mode && (
                  <span className="inline-flex items-center gap-1.5">
                    <Monitor className="h-4 w-4 text-white/60" />
                    Mode: {course.mode}
                  </span>
                )}
                {course.eligibility && (
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-white/60" />
                    Eligibility: {course.eligibility}
                  </span>
                )}
              </div>
            </div>

            <div className="lg:col-span-4">
              <Card className="overflow-hidden shadow-[var(--shadow-lg)] text-[var(--text-primary)]">
                {(course.bannerURL || course.thumbnailURL) && (
                  <img
                    src={course.bannerURL || course.thumbnailURL}
                    alt={course.title}
                    className="aspect-video w-full object-cover border-b border-[var(--border-default)]"
                  />
                )}
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-extrabold">
                      {hasDiscount
                        ? formatCurrencyINR(course.discountedPrice)
                        : formatCurrencyINR(course.price)}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm line-through text-[var(--text-muted)]">
                        {formatCurrencyINR(course.price)}
                      </span>
                    )}
                  </div>
                  {enrolled ? (
                    <Link href="/student/courses" className="block">
                      <Button className="w-full" size="lg" variant="secondary">
                        Enrolled — Go to My Courses
                      </Button>
                    </Link>
                  ) : (
                    <Button className="w-full" size="lg" onClick={handleEnroll} loading={enrolling}>
                      Enroll in Course
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Intellipaat-style Horizontal Section Tabs */}
      <div className="sticky top-16 md:top-18 z-20 border-b border-[var(--border-default)] bg-[var(--surface-card)]">
        <div className="container-page flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <a
              key={tab.id}
              href={`#${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-3.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? "border-[var(--brand-primary)] text-[var(--text-primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
            </a>
          ))}
        </div>
      </div>

      {/* Course Details Content */}
      <section className="container-page py-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div id="overview" className="scroll-mt-32 space-y-6">
            {(course.overview || course.description) && (
              <Card>
                <CardHeader>
                  <CardTitle>Course Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {course.overview && <p>{course.overview}</p>}
                  {course.description && (
                    <div
                      className="prose prose-sm max-w-none text-[var(--text-secondary)]"
                      dangerouslySetInnerHTML={{ __html: course.description }}
                    />
                  )}
                </CardContent>
              </Card>
            )}

            {Array.isArray(course.objectives) && course.objectives.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Course Objectives</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {course.objectives.map((obj, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[var(--status-success)]" />
                      <span>{obj}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {Array.isArray(course.curriculum) && course.curriculum.length > 0 && (
            <div id="curriculum" className="scroll-mt-32">
              <Card>
                <CardHeader>
                  <CardTitle>Curriculum &amp; Modules</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {course.curriculum.map((mod, idx) => (
                    <div
                      key={idx}
                      className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-sm">
                          Module {idx + 1}: {mod.title}
                        </h4>
                        {mod.duration && <Badge variant="neutral">{mod.duration}</Badge>}
                      </div>
                      {Array.isArray(mod.lessons) && mod.lessons.length > 0 && (
                        <ul className="mt-2.5 list-disc pl-5 text-xs text-[var(--text-secondary)] space-y-1">
                          {mod.lessons.map((lesson, lIdx) => (
                            <li key={lIdx}>{lesson}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {Array.isArray(course.outcomes) && course.outcomes.length > 0 && (
            <div id="outcomes" className="scroll-mt-32">
              <Card>
                <CardHeader>
                  <CardTitle>Learning Outcomes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {course.outcomes.map((out, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[var(--brand-primary)]" />
                      <span>{out}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {Array.isArray(course.faqs) && course.faqs.length > 0 && (
            <div id="faqs" className="scroll-mt-32">
              <Card>
                <CardHeader>
                  <CardTitle>Course FAQs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {course.faqs.map((f, idx) => (
                    <div key={idx} className="space-y-1">
                      <h4 className="font-semibold text-sm">{f.question}</h4>
                      <p className="text-sm text-[var(--text-secondary)]">{f.answer}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Instructor & Meta Sidebar */}
        <div id="instructor" className="lg:col-span-4 space-y-6 scroll-mt-32">
          {course.instructor?.name && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <UserCheck className="h-4 w-4" />
                  <span>Instructor Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-bold text-[var(--text-primary)]">{course.instructor.name}</p>
                {course.instructor.title && (
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    {course.instructor.title}
                  </p>
                )}
                {course.instructor.bio && (
                  <p className="text-[var(--text-secondary)]">{course.instructor.bio}</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}

export default function CourseDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12 space-y-6">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <CourseDetailContent />
    </Suspense>
  );
}
