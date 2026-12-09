"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Star } from "lucide-react";
import { fetchPublishedCategories, fetchPublishedCourses } from "@/services/publicService";

const FALLBACK_CATEGORIES = [
  { id: "data", name: "Data", slug: "data" },
  { id: "ai", name: "AI", slug: "ai" },
  { id: "business", name: "Business", slug: "business" },
  { id: "sales-marketing", name: "Sales & Marketing", slug: "sales-marketing" },
  { id: "it", name: "IT", slug: "it" },
  { id: "software-engineering", name: "Software Engineering", slug: "software-engineering" },
  { id: "health", name: "Health", slug: "health" },
];

const FALLBACK_COURSES = [
  {
    id: "ibm-data-science",
    categoryId: "data",
    title: "Data Science Professional Certificate",
    provider: "EzyKnot · Data",
    rating: "4.6",
    reviews: "15.2K",
    level: "Beginner",
    type: "Professional Certificate",
    badge: "Recently updated",
    badgeStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
    img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "excel-beginners",
    categoryId: "data",
    title: "Microsoft Excel for Beginners",
    provider: "EzyKnot · Analytics",
    rating: "4.7",
    reviews: "7.6K",
    level: "Beginner",
    type: "Professional Certificate",
    badge: "New",
    badgeStyle: "bg-slate-100 text-slate-700 border-slate-200",
    img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "prompt-engineering",
    categoryId: "data",
    title: "Prompt Engineering & AI Workflows",
    provider: "EzyKnot · AI Lab",
    rating: "4.8",
    reviews: "9.7K",
    level: "Beginner",
    type: "Specialization",
    badge: "Top AI program",
    badgeStyle: "bg-purple-50 text-purple-700 border-purple-200",
    img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "sql-analytics",
    categoryId: "data",
    title: "SQL & Power BI Data Analytics",
    provider: "EzyKnot · Data",
    rating: "4.7",
    reviews: "5.4K",
    level: "Intermediate",
    type: "Specialization",
    badge: "Popular",
    badgeStyle: "bg-amber-50 text-amber-800 border-amber-200",
    img: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "ai-foundations",
    categoryId: "ai",
    title: "Generative AI for Everyone",
    provider: "EzyKnot · AI Lab",
    rating: "4.9",
    reviews: "12.1K",
    level: "Beginner",
    type: "Specialization",
    badge: "Top AI program",
    badgeStyle: "bg-purple-50 text-purple-700 border-purple-200",
    img: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "ml-specialization",
    categoryId: "ai",
    title: "Machine Learning & Deep Learning",
    provider: "EzyKnot · AI Lab",
    rating: "4.8",
    reviews: "8.9K",
    level: "Intermediate",
    type: "Professional Certificate",
    badge: "Recently updated",
    badgeStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
    img: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "business-analytics",
    categoryId: "business",
    title: "Business Strategy & Financial Modeling",
    provider: "EzyKnot · Business",
    rating: "4.7",
    reviews: "6.3K",
    level: "Beginner",
    type: "Professional Certificate",
    badge: "Popular",
    badgeStyle: "bg-amber-50 text-amber-800 border-amber-200",
    img: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "digital-marketing",
    categoryId: "sales-marketing",
    title: "Digital Marketing & Growth Analytics",
    provider: "EzyKnot · Marketing",
    rating: "4.6",
    reviews: "4.8K",
    level: "Beginner",
    type: "Professional Certificate",
    badge: "Recently updated",
    badgeStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
    img: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "it-support",
    categoryId: "it",
    title: "IT Support & Cloud Administration",
    provider: "EzyKnot · IT",
    rating: "4.8",
    reviews: "10.5K",
    level: "Beginner",
    type: "Professional Certificate",
    badge: "New",
    badgeStyle: "bg-slate-100 text-slate-700 border-slate-200",
    img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "fullstack-swe",
    categoryId: "software-engineering",
    title: "Full Stack Software Engineering",
    provider: "EzyKnot · Engineering",
    rating: "4.9",
    reviews: "14.2K",
    level: "Beginner",
    type: "Professional Certificate",
    badge: "Recently updated",
    badgeStyle: "bg-emerald-50 text-emerald-700 border-emerald-200",
    img: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
  {
    id: "healthcare-management",
    categoryId: "health",
    title: "Healthcare & Clinical Data Management",
    provider: "EzyKnot · Health",
    rating: "4.7",
    reviews: "3.1K",
    level: "Beginner",
    type: "Specialization",
    badge: "New",
    badgeStyle: "bg-slate-100 text-slate-700 border-slate-200",
    img: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=75",
    href: "/courses",
  },
];

export default function CategoriesPage() {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [courses, setCourses] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(FALLBACK_CATEGORIES[0].id);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublishedCategories().catch(() => []),
      fetchPublishedCourses().catch(() => []),
    ]).then(([cats, crs]) => {
      if (!active) return;
      if (cats.length > 0) {
        setCategories(cats);
        setSelectedCategoryId(cats[0].id);
      }
      if (crs.length > 0) {
        setCourses(crs);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const usingFallbackCourses = courses.length === 0;

  const filteredCourses = useMemo(() => {
    if (!usingFallbackCourses) {
      const matched = courses.filter((c) => c.categoryId === selectedCategoryId);
      return matched.length > 0 ? matched : courses;
    }
    const matchedFallback = FALLBACK_COURSES.filter(
      (c) => c.categoryId === selectedCategoryId
    );
    return matchedFallback.length > 0 ? matchedFallback : FALLBACK_COURSES;
  }, [courses, selectedCategoryId, usingFallbackCourses]);

  const visibleCourses = showAll ? filteredCourses : filteredCourses.slice(0, 3);
  const remainingCount = Math.max(0, filteredCourses.length - 3);

  return (
    <div className="min-h-[80vh] bg-[#faf8f4] py-10 md:py-16">
      <div className="container-page">
        <div className="rounded-3xl border border-[#e6dfd3] bg-[#f4f7fc] p-6 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Left Column: Title, Copy, CTA */}
            <div className="lg:col-span-3 space-y-4 lg:pt-8">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#102860] leading-tight">
                Gain the skills employers want
              </h1>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Join learners who achieved a positive career outcome, like new job
                opportunities, increased knowledge, and improved performance at work.
              </p>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102860] hover:underline pt-1"
              >
                <span>Explore courses</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Right Column: Category Pill Tabs + Cards Grid */}
            <div className="lg:col-span-9 space-y-6">
              {/* Pill Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat) => {
                  const active = selectedCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId(cat.id);
                        setShowAll(false);
                      }}
                      className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#102860] text-white shadow-xs"
                          : "border border-[#d5dce8] bg-white text-[#102860] hover:bg-[#eef2fa]"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              {/* Course Cards */}
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-72 rounded-2xl border border-[#e2e8f0] bg-white animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                    {visibleCourses.map((course) => {
                      const imgSrc =
                        course.thumbnailURL ||
                        course.imageURL ||
                        course.img ||
                        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=75";
                      const href = course.slug
                        ? `/courses/${course.slug}`
                        : course.href || `/courses`;
                      const provider = course.instructorName || course.provider || "EzyKnot";
                      const rating = course.rating || "4.8";
                      const reviews = course.reviews || "1.2K";
                      const level = course.level || "Beginner";
                      const type = course.type || "Professional Certificate";
                      const badge = course.badge || (course.featured ? "Popular" : "Recently updated");
                      const badgeStyle =
                        course.badgeStyle || "bg-emerald-50 text-emerald-700 border-emerald-200";

                      return (
                        <Link
                          key={course.id}
                          href={href}
                          className="group rounded-2xl border border-[#e2e8f0] bg-white p-3 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            <div className="aspect-video w-full overflow-hidden rounded-xl bg-[#102860]">
                              <img
                                src={imgSrc}
                                alt={course.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>

                            <div className="space-y-1.5 px-1">
                              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                                <span className="flex h-5 w-5 items-center justify-center rounded border border-[#e2e8f0] bg-[#faf8f4] text-[#102860]">
                                  <BookOpen className="h-3 w-3" />
                                </span>
                                <span className="truncate font-medium">{provider}</span>
                              </div>

                              <h2 className="text-sm sm:text-base font-bold text-[#102860] leading-snug line-clamp-2 group-hover:text-[#102860] transition-colors">
                                {course.title}
                              </h2>

                              <p className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                                <Star className="h-3.5 w-3.5 fill-[#102860] text-[#102860] shrink-0" />
                                <span className="font-semibold text-[#102860]">{rating}</span>
                                <span>({reviews})</span>
                                <span>·</span>
                                <span className="truncate">
                                  {level} · {type}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="px-1 pt-3">
                            <span
                              className={`inline-block rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}
                            >
                              {badge}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  {remainingCount > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowAll((prev) => !prev)}
                        className="rounded-lg border border-[#102860] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#102860] hover:bg-[#eef2fa] transition-colors cursor-pointer"
                      >
                        {showAll ? "Show less" : `Show ${remainingCount} more`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
