"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, Search, SlidersHorizontal } from "lucide-react";
import { fetchPublishedCategories, fetchPublishedCourses } from "@/services/publicService";
import { COURSE_LEVELS, COURSE_TYPES } from "@/constants/enums";
import { DEFAULT_CATEGORIES, DEFAULT_COURSES } from "@/constants/catalogDefaults";
import CourseCard from "@/components/courses/CourseCard";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import { CardSkeleton } from "@/components/common/Skeleton";
import Pagination from "@/components/common/Pagination";

const PAGE_SIZE = 9;

function CoursesCatalogContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "";

  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState(DEFAULT_COURSES);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);

  const [search, setSearch] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [levelFilter, setLevelFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [sortBy, setSortBy] = useState("order");
  const [currentPage, setCurrentPage] = useState(1);

  const paramsKey = `${initialQuery}|${initialCategory}`;
  const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);
  if (paramsKey !== prevParamsKey) {
    setPrevParamsKey(paramsKey);
    setSearch(initialQuery);
    setCategoryFilter(initialCategory);
    setCurrentPage(1);
  }

  useEffect(() => {
    let active = true;
    async function loadData() {
      try {
        const [courseList, catList] = await Promise.all([
          fetchPublishedCourses().catch(() => []),
          fetchPublishedCategories().catch(() => []),
        ]);
        if (!active) return;
        const finalCats = catList.length > 0 ? catList : DEFAULT_CATEGORIES;
        const catMap = Object.fromEntries(finalCats.map((c) => [c.id, c.name]));
        setCategories(finalCats);
        if (courseList.length > 0) {
          setCourses(
            courseList.map((c) => ({
              ...c,
              categoryName: c.categoryName || catMap[c.categoryId] || "",
            }))
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (q) {
        const hay = `${c.title || ""} ${c.shortDescription || ""} ${c.categoryName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (categoryFilter && c.categoryId !== categoryFilter) return false;
      if (levelFilter && c.level !== levelFilter) return false;
      if (typeFilter && c.type !== typeFilter) return false;

      const effectivePrice = Number(c.discountedPrice ?? c.price ?? 0);
      if (priceFilter === "free" && effectivePrice > 0) return false;
      if (priceFilter === "paid" && effectivePrice <= 0) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort(
        (a, b) => Number(a.discountedPrice ?? a.price ?? 0) - Number(b.discountedPrice ?? b.price ?? 0)
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a, b) => Number(b.discountedPrice ?? b.price ?? 0) - Number(a.discountedPrice ?? a.price ?? 0)
      );
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    }
    return list;
  }, [courses, search, categoryFilter, levelFilter, typeFilter, priceFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const displayed = filteredCourses.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="container-page py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Explore Courses</h1>
        <p className="text-[var(--text-secondary)]">
          Browse published programs across categories, skill levels, and learning modes.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 md:p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
          <SlidersHorizontal className="h-4 w-4" />
          <span>Search & Filter Courses</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2">
            <Input
              placeholder="Search by course name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <Select
            placeholder="All Categories"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            placeholder="All Levels"
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={COURSE_LEVELS}
          />
          <Select
            placeholder="Course Type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={COURSE_TYPES}
          />
          <Select
            placeholder="Sort By"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: "order", label: "Recommended" },
              { value: "price-asc", label: "Price: Low to High" },
              { value: "price-desc", label: "Price: High to Low" },
              { value: "rating", label: "Highest Rated" },
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <Select
              placeholder="Price: Any"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              options={[
                { value: "free", label: "Free Only" },
                { value: "paid", label: "Paid Only" },
              ]}
              wrapperClassName="w-40"
            />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Showing {displayed.length} of {filteredCourses.length} published courses
          </p>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching courses found"
          description="Try adjusting your search or filter criteria, or publish courses from the Admin Panel."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setCategoryFilter("");
                setLevelFilter("");
                setTypeFilter("");
                setPriceFilter("");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayed.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalItems={filteredCourses.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="courses"
          />
        </>
      )}
    </div>
  );
}

export default function CoursesPage() {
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
      <CoursesCatalogContent />
    </Suspense>
  );
}
