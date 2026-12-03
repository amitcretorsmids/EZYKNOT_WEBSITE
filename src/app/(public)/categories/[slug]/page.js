"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, Search } from "lucide-react";
import { fetchCategoryBySlug, fetchPublishedCourses } from "@/services/publicService";
import { getDocumentById } from "@/lib/firebase/firestore";
import CourseCard from "@/components/courses/CourseCard";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import { CardSkeleton } from "@/components/common/Skeleton";

function CategoryDetailContent() {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(null);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        let cat = await fetchCategoryBySlug(slug);
        if (!cat) {
          cat = await getDocumentById("categories", slug);
        }
        if (!active) return;
        setCategory(cat);

        if (cat) {
          const list = await fetchPublishedCourses({ categoryId: cat.id }).catch(() => []);
          if (active) setCourses(list);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) =>
      `${c.title || ""} ${c.shortDescription || ""}`.toLowerCase().includes(q)
    );
  }, [courses, search]);

  if (loading) {
    return (
      <div className="container-page py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Category not found"
          description="This category may be unavailable or unpublished."
          action={
            <Link href="/categories">
              <Button variant="outline">Back to Categories</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-page py-10 md:py-14 space-y-8">
      <div className="space-y-4">
        <Link
          href="/categories"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All Categories</span>
        </Link>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-3xl font-extrabold tracking-tight">{category.name}</h1>
            <p className="text-[var(--text-secondary)]">{category.description}</p>
          </div>
          <div className="w-full md:w-72">
            <Input
              placeholder={`Search in ${category.name}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses in this category yet"
          description="Published courses assigned to this category will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoryDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      }
    >
      <CategoryDetailContent />
    </Suspense>
  );
}
