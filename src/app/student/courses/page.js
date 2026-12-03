"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDocumentById } from "@/lib/firebase/firestore";
import { fetchPublishedCourses } from "@/services/publicService";
import CourseCard from "@/components/courses/CourseCard";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import { CardSkeleton } from "@/components/common/Skeleton";

export default function StudentCoursesPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      try {
        const [profile, allCourses] = await Promise.all([
          getDocumentById("studentProfiles", user.uid).catch(() => null),
          fetchPublishedCourses().catch(() => []),
        ]);
        if (!active) return;
        const enrolledIds = new Set(profile?.enrolledCourseIds || []);
        setEnrolledCourses(allCourses.filter((c) => enrolledIds.has(c.id)));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Courses</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Courses you have enrolled in through Ezyknot.
          </p>
        </div>
        <Link href="/courses">
          <Button variant="outline">Browse More Courses</Button>
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : enrolledCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="You have not enrolled in any courses yet"
          description="Explore our catalog and enroll in a course to track your learning here."
          action={
            <Link href="/courses">
              <Button>Explore Courses</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrolledCourses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      )}
    </div>
  );
}
