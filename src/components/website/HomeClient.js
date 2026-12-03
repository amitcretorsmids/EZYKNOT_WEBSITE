"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Layers,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  fetchHomepageSections,
  fetchPublishedAcademicResources,
  fetchPublishedCategories,
  fetchPublishedCourses,
  fetchPublishedFaqs,
  fetchPublishedInternships,
  fetchPublishedTestimonials,
  submitContactInquiry,
} from "@/services/publicService";
import CourseCard from "@/components/courses/CourseCard";
import Button from "@/components/common/Button";
import Badge from "@/components/common/Badge";
import Input from "@/components/common/Input";
import { Card } from "@/components/common/Card";
import { CardSkeleton } from "@/components/common/Skeleton";
import EmptyState from "@/components/common/EmptyState";
import { formatDisplayDate } from "@/lib/utils/format";

export default function HomeClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategoryTab, setActiveCategoryTab] = useState("all");
  const [openFaq, setOpenFaq] = useState(0);

  const [leadForm, setLeadForm] = useState({ name: "", phone: "", email: "", interest: "" });
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const [cmsMap, setCmsMap] = useState({});
  const [categories, setCategories] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [internships, setInternships] = useState([]);
  const [academicResources, setAcademicResources] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [sections, cats, courses, ints, acad, tests, faqList] = await Promise.all([
          fetchHomepageSections().catch(() => []),
          fetchPublishedCategories().catch(() => []),
          fetchPublishedCourses().catch(() => []),
          fetchPublishedInternships().catch(() => []),
          fetchPublishedAcademicResources().catch(() => []),
          fetchPublishedTestimonials().catch(() => []),
          fetchPublishedFaqs().catch(() => []),
        ]);

        if (!active) return;

        const map = {};
        for (const s of sections) {
          if (s.section) map[s.section] = s.content || {};
        }

        setCmsMap(map);
        setCategories(cats);
        setAllCourses(courses);
        setInternships(ints.slice(0, 3));
        setAcademicResources(acad.slice(0, 4));
        setTestimonials(tests.slice(0, 6));
        setFaqs(faqList);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const hero = cmsMap.hero || {};
  const stats = cmsMap.stats || {};
  const whyChoose = cmsMap.whyChoose || {};
  const benefits = cmsMap.benefits || {};
  const rankPromo = cmsMap.rankPredictorPromo || {};
  const ctaSection = cmsMap.cta || {};

  const tabbedCourses = useMemo(() => {
    const filtered =
      activeCategoryTab === "all"
        ? allCourses
        : allCourses.filter((c) => c.categoryId === activeCategoryTab);
    return filtered.slice(0, 6);
  }, [allCourses, activeCategoryTab]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/courses?q=${encodeURIComponent(q)}` : "/courses");
  };

  const handleLeadSubmit = async (e) => {
    e.preventDefault();
    if (!leadForm.name.trim() || !leadForm.email.trim()) {
      toast.error("Please enter your name and email.");
      return;
    }
    setLeadSubmitting(true);
    try {
      await submitContactInquiry({
        name: leadForm.name.trim(),
        email: leadForm.email.trim(),
        phone: leadForm.phone.trim(),
        subject: leadForm.interest
          ? `Program Enquiry: ${leadForm.interest}`
          : "Homepage Callback Request",
        message: `Quick callback / program counseling request from homepage.${
          leadForm.interest ? ` Interested in: ${leadForm.interest}` : ""
        }`,
      });
      toast.success("Request received! Our academic counselor will reach out soon.");
      setLeadForm({ name: "", phone: "", email: "", interest: "" });
    } catch (err) {
      toast.error(err.message || "Unable to submit request right now.");
    } finally {
      setLeadSubmitting(false);
    }
  };

  const defaultStats = [
    {
      label: stats.stat1Label || "Published Programs",
      value: stats.stat1Value || String(allCourses.length || "Dynamic"),
    },
    {
      label: stats.stat2Label || "Skill Categories",
      value: stats.stat2Value || String(categories.length || "Modular"),
    },
    {
      label: stats.stat3Label || "Internship Tracks",
      value: stats.stat3Value || String(internships.length || "Active"),
    },
    {
      label: stats.stat4Label || "Credential Verification",
      value: stats.stat4Value || "QR & ID",
    },
  ];

  return (
    <div>
      {/* 1. Intellipaat-Inspired Deep Navy Gradient Hero */}
      <section className="hero-gradient relative overflow-hidden text-white">
        <div className="container-page py-12 md:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/40 bg-orange-500/15 px-3.5 py-1 text-xs font-semibold text-orange-200">
                <Sparkles className="h-3.5 w-3.5 text-[var(--brand-cta)]" />
                <span>{hero.badge || "Ezyknot Career & Academic Platform"}</span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.12]">
                {hero.title ||
                  "Accelerate Your Career with Industry Programs, Internships & Verified Credentials"}
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-blue-100/90 leading-relaxed">
                {hero.subtitle ||
                  "Explore structured category-wise courses, apply for internships with real-time tracking, access university academic resources, and predict college cutoffs."}
              </p>

              {/* Prominent White Search Bar + Vibrant Orange CTA */}
              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-2.5 max-w-xl rounded-[var(--radius-xl)] bg-white/10 p-2 backdrop-blur-sm border border-white/15"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="What do you want to learn today?"
                    aria-label="Search courses"
                    className="h-12 w-full rounded-[var(--radius-lg)] bg-white pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                </div>
                <Button type="submit" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {hero.primaryCtaLabel || "Explore Programs"}
                </Button>
              </form>

              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-medium text-blue-200">Popular:</span>
                  {categories.slice(0, 5).map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/categories/${cat.slug || cat.id}`}
                      className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white hover:bg-[var(--brand-cta)] hover:border-[var(--brand-cta)] transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-blue-100">
                <Link
                  href={hero.secondaryCtaHref || "/internship"}
                  className="inline-flex items-center gap-1.5 hover:text-[var(--brand-cta)] transition-colors"
                >
                  <Briefcase className="h-4 w-4 text-[var(--brand-cta)]" />
                  <span>{hero.secondaryCtaLabel || "Explore Internships"}</span>
                </Link>
                <Link
                  href="/rank-predictor"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--brand-cta)] transition-colors"
                >
                  <TrendingUp className="h-4 w-4 text-[var(--brand-cta)]" />
                  <span>Rank Predictor</span>
                </Link>
                <Link
                  href="/verify-certificate"
                  className="inline-flex items-center gap-1.5 hover:text-[var(--brand-cta)] transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 text-[var(--brand-cta)]" />
                  <span>Verify Certificate</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Hero Media OR Intellipaat-Style Floating White Counseling Card */}
            <div className="lg:col-span-5">
              {hero.imageURL ? (
                <div className="overflow-hidden rounded-[var(--radius-xl)] border border-white/20 shadow-[var(--shadow-lg)]">
                  <img
                    src={hero.imageURL}
                    alt={hero.title || "Ezyknot Platform"}
                    className="w-full h-auto object-cover"
                  />
                </div>
              ) : (
                <Card className="p-6 shadow-[var(--shadow-lg)] border-t-4 border-t-[var(--brand-cta)] text-[var(--text-primary)]">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-[var(--brand-primary)]">
                        Request Program Guidance
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        Get course &amp; internship guidance from the Ezyknot team.
                      </p>
                    </div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-50 text-[var(--brand-cta)]">
                      <PhoneCall className="h-5 w-5" />
                    </span>
                  </div>

                  <form onSubmit={handleLeadSubmit} className="space-y-3">
                    <Input
                      placeholder="Full Name *"
                      required
                      value={leadForm.name}
                      onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                    />
                    <Input
                      type="email"
                      placeholder="Email Address *"
                      required
                      value={leadForm.email}
                      onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                    />
                    <Input
                      type="tel"
                      placeholder="Mobile Number"
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                    />
                    <Input
                      placeholder="Interested Course / Domain (Optional)"
                      value={leadForm.interest}
                      onChange={(e) => setLeadForm({ ...leadForm, interest: e.target.value })}
                    />
                    <Button type="submit" className="w-full" size="lg" loading={leadSubmitting}>
                      Secure Free Counseling
                    </Button>
                  </form>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. White Trust & Stats Card Strip */}
      <section className="border-b border-[var(--border-default)] bg-[var(--surface-card)] shadow-[var(--shadow-sm)]">
        <div className="container-page py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center lg:text-left">
            {defaultStats.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col lg:flex-row lg:items-center gap-1.5 lg:gap-4 lg:border-r lg:last:border-r-0 border-[var(--border-default)] lg:pr-6"
              >
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--brand-cta)]">
                  {item.value}
                </span>
                <span className="text-xs sm:text-sm font-medium text-[var(--brand-primary)] leading-snug">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive Category-Tabbed "Explore Programs" Section */}
      <section className="container-page py-14 md:py-18 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <Badge variant="warning" className="mb-2">
              Explore Programs
            </Badge>
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--brand-primary)] sm:text-3xl">
              Industry-Aligned Courses &amp; Certifications
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Filter programs by category directly or open the full catalog.
            </p>
          </div>
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-cta)] hover:underline shrink-0"
          >
            View All Programs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setActiveCategoryTab("all")}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeCategoryTab === "all"
                ? "bg-[var(--brand-cta)] text-white shadow-xs"
                : "border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--brand-primary)] hover:bg-[var(--brand-secondary)]"
            }`}
          >
            All Programs
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategoryTab(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                activeCategoryTab === cat.id
                  ? "bg-[var(--brand-cta)] text-white shadow-xs"
                  : "border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--brand-primary)] hover:bg-[var(--brand-secondary)]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : tabbedCourses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No published courses in this category yet"
            description="Publish courses from the Admin Panel to display them here automatically."
            action={
              <Link href="/courses">
                <Button variant="outline" size="sm">Open Course Catalog</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tabbedCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Popular Course Categories Grid */}
      <section className="border-y border-[var(--border-default)] bg-[var(--surface-card)]">
        <div className="container-page py-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[var(--brand-primary)] sm:text-3xl">
                Browse by Learning Domain
              </h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                Explore structured tracks organized by category.
              </p>
            </div>
            <Link
              href="/categories"
              className="text-sm font-semibold text-[var(--brand-cta)] hover:underline"
            >
              All Categories &rarr;
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="Categories managed dynamically"
              description="Create and publish categories from the Admin Panel to populate this section."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {categories.slice(0, 8).map((cat) => (
                <Link key={cat.id} href={`/categories/${cat.slug || cat.id}`}>
                  <Card hoverable className="h-full p-5 flex flex-col justify-between gap-3 bg-[var(--surface-background)]/60">
                    <div>
                      {cat.imageURL ? (
                        <img
                          src={cat.imageURL}
                          alt={cat.name}
                          className="mb-3 h-28 w-full rounded-[var(--radius-md)] object-cover border border-[var(--border-default)]"
                        />
                      ) : (
                        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--brand-secondary)] text-[var(--brand-primary)]">
                          <Layers className="h-5 w-5" />
                        </div>
                      )}
                      <h3 className="font-bold text-[var(--brand-primary)]">{cat.name}</h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                        {cat.description || "Explore courses in this domain."}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[var(--brand-cta)]">
                      Explore Domain &rarr;
                    </span>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Why Choose Ezyknot & Student Learning Benefits */}
      <section className="container-page py-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Card className="p-6 md:p-8 border-t-4 border-t-[var(--brand-primary)]">
          <h2 className="text-xl font-bold text-[var(--brand-primary)] sm:text-2xl">
            {whyChoose.title || "Why Choose Ezyknot"}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {whyChoose.subtitle ||
              "Structured for practical learning, career readiness, and trusted verification."}
          </p>
          <ul className="mt-5 space-y-3">
            {(whyChoose.items || [
              "Structured category-wise courses with clear curriculum modules",
              "Verified certificates with unique server IDs and QR verification",
              "Direct internship discovery with end-to-end application tracking",
              "Academic syllabus, PYQs, exam notices, and rank prediction in one place",
            ]).map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[var(--status-success)]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6 md:p-8 border-t-4 border-t-[var(--brand-cta)]">
          <h2 className="text-xl font-bold text-[var(--brand-primary)] sm:text-2xl">
            {benefits.title || "Learning & Career Benefits"}
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {benefits.subtitle ||
              "A single student account connects coursework, resumes, and verified credentials."}
          </p>
          <ul className="mt-5 space-y-3">
            {(benefits.items || [
              "Unified student dashboard for courses, resumes, and certificates",
              "Fast mobile OTP verification powered by MSG91",
              "Transparent historical-cutoff Rank Predictor for admission planning",
              "Centralized academic repository modeled for engineering students",
            ]).map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-[var(--brand-cta)]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* 6. Internship Opportunities & Academic Resources */}
      <section className="border-y border-[var(--border-default)] bg-[var(--surface-card)]">
        <div className="container-page py-14 grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[var(--brand-primary)] sm:text-2xl flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-[var(--brand-cta)]" />
                <span>Internship Opportunities</span>
              </h2>
              <Link
                href="/internship"
                className="text-sm font-semibold text-[var(--brand-cta)] hover:underline"
              >
                View All &rarr;
              </Link>
            </div>
            {internships.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No active internships posted"
                description="Published internships from the Admin Panel appear here automatically."
              />
            ) : (
              <div className="space-y-3">
                {internships.map((item) => (
                  <Link key={item.id} href={`/internship/${item.slug || item.id}`}>
                    <Card hoverable className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-sm text-[var(--brand-primary)]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          {item.organizationName} • {item.workMode} • {item.duration}
                        </p>
                      </div>
                      <Badge variant="cta">Apply</Badge>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-[var(--brand-primary)] sm:text-2xl flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[var(--brand-accent)]" />
                <span>Academic Resources</span>
              </h2>
              <Link
                href="/student/academics"
                className="text-sm font-semibold text-[var(--brand-accent)] hover:underline"
              >
                Open Section &rarr;
              </Link>
            </div>
            {academicResources.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="Academic repository ready"
                description="Syllabus PDFs, PYQs, results, calendars, and notices published by admins appear here."
              />
            ) : (
              <div className="space-y-3">
                {academicResources.map((res) => (
                  <Card key={res.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-sm text-[var(--brand-primary)]">
                        {res.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {res.type} • {formatDisplayDate(res.publicationDate)}
                      </p>
                    </div>
                    <Link href="/student/academics">
                      <Button size="sm" variant="outline">View</Button>
                    </Link>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. Dual Spotlight: Rank Predictor + Certificate Verification */}
      <section className="container-page py-14 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-8 hero-gradient text-white flex flex-col justify-between gap-6 border-0">
          <div className="space-y-3">
            <Badge className="bg-orange-500/20 text-orange-200 border-orange-400/30">
              Admission Planning
            </Badge>
            <h2 className="text-2xl font-bold sm:text-3xl">
              {rankPromo.title || "Predict Suitable Colleges with Ezyknot Rank Predictor"}
            </h2>
            <p className="text-sm text-blue-100/90">
              {rankPromo.subtitle ||
                "Evaluate your examination rank, category, gender, and state quota against historical cutoff records."}
            </p>
          </div>
          <div>
            <Link href="/rank-predictor">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Launch Rank Predictor
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-8 flex flex-col justify-between gap-6 bg-[var(--surface-card)]">
          <div className="space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-orange-50 text-[var(--brand-cta)]">
              <Award className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-[var(--brand-primary)] sm:text-2xl">
              Instant Certificate Verification
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Employers and institutions can verify any Ezyknot certificate via QR scan or
              certificate ID.
            </p>
          </div>
          <div>
            <Link href="/verify-certificate">
              <Button variant="navy" size="lg" leftIcon={<ShieldCheck className="h-4 w-4" />}>
                Verify a Certificate
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* 8. Testimonials */}
      {testimonials.length > 0 && (
        <section className="border-t border-[var(--border-default)] bg-[var(--surface-card)]">
          <div className="container-page py-14">
            <h2 className="text-2xl font-extrabold tracking-tight text-[var(--brand-primary)] sm:text-3xl mb-8">
              Student Reviews &amp; Outcomes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <Card key={t.id} className="p-5 space-y-3">
                  <div className="flex items-center gap-1 text-[var(--brand-cta)]">
                    {Array.from({ length: Number(t.rating || 5) }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    &ldquo;{t.message}&rdquo;
                  </p>
                  <p className="text-sm font-semibold text-[var(--brand-primary)]">
                    {t.studentName}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. FAQs */}
      {faqs.length > 0 && (
        <section className="container-page py-14">
          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--brand-primary)] sm:text-3xl mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3 max-w-3xl">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <Card key={faq.id} className="overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-sm text-[var(--brand-primary)] cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[var(--border-default)] px-5 py-4 text-sm text-[var(--text-secondary)]">
                      {faq.answer}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* 10. Bottom Call-to-action */}
      <section className="border-t border-[var(--border-default)] bg-[var(--surface-card)]">
        <div className="container-page py-14 text-center space-y-5">
          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--brand-primary)] sm:text-3xl">
            {ctaSection.title || "Ready to Advance Your Learning Journey with Ezyknot?"}
          </h2>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-[var(--text-secondary)]">
            {ctaSection.subtitle ||
              "Create your student profile with mobile OTP verification and access programs, internships, and verified credentials."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg">Register Now</Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" size="lg">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
