"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, Calendar, MapPin, Search, ArrowRight, Users } from "lucide-react";
import { fetchPublishedInternships } from "@/services/publicService";
import { WORK_MODES } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Button from "@/components/common/Button";
import Badge from "@/components/common/Badge";
import { Card, CardContent, CardFooter } from "@/components/common/Card";
import EmptyState from "@/components/common/EmptyState";
import { CardSkeleton } from "@/components/common/Skeleton";

const FALLBACK_ENGINEERING_INTERNSHIPS = [
  {
    id: "swe-fullstack-intern",
    title: "Software Engineering Intern (Full Stack)",
    organizationName: "EzyKnot Tech Labs",
    category: "Computer Science & IT",
    workMode: "Remote",
    location: "Bengaluru / Remote",
    duration: "3 Months • ₹15,000/mo",
    availablePositions: 12,
    applicationDeadline: "2027-01-31",
    description:
      "Build production Next.js, React, and Node.js modules, REST APIs, and scalable cloud features with senior engineers.",
    imageURL:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
  {
    id: "ai-ml-engineering-intern",
    title: "AI & Machine Learning Engineering Intern",
    organizationName: "EzyKnot AI Studio",
    category: "AI & Data Science",
    workMode: "Remote",
    location: "Hyderabad / Remote",
    duration: "6 Months • ₹18,000/mo",
    availablePositions: 6,
    applicationDeadline: "2027-02-15",
    description:
      "Work on LLM prompt pipelines, Python data preprocessing, model evaluation, and real-time analytics dashboards.",
    imageURL:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
  {
    id: "embedded-ece-intern",
    title: "Embedded Systems & IoT Engineering Intern",
    organizationName: "VoltEdge Systems",
    category: "Electronics & ECE",
    workMode: "Hybrid",
    location: "Pune, Maharashtra",
    duration: "6 Months • ₹12,000/mo",
    availablePositions: 8,
    applicationDeadline: "2027-02-10",
    description:
      "Design PCB prototypes, program ESP32/STM32 microcontrollers in C/C++, and test sensor telemetry pipelines.",
    imageURL:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
  {
    id: "mechanical-cad-intern",
    title: "CAD & Mechanical Design Engineering Intern",
    organizationName: "Apex Precision Works",
    category: "Mechanical Engineering",
    workMode: "On-site",
    location: "Chennai, Tamil Nadu",
    duration: "4 Months • ₹10,000/mo",
    availablePositions: 5,
    applicationDeadline: "2027-01-25",
    description:
      "Create 3D assemblies in SolidWorks & AutoCAD, perform FEA stress simulations, and assist manufacturing QA.",
    imageURL:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
  {
    id: "civil-structural-intern",
    title: "Structural & Civil Site Engineering Intern",
    organizationName: "BuildCore Infra",
    category: "Civil Engineering",
    workMode: "On-site",
    location: "Delhi NCR",
    duration: "3 Months • ₹12,000/mo",
    availablePositions: 10,
    applicationDeadline: "2027-02-05",
    description:
      "Assist site engineers with AutoCAD structural drawings, BOQ estimation, concrete testing, and project scheduling.",
    imageURL:
      "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
  {
    id: "cloud-devops-intern",
    title: "Cloud & DevOps Engineering Intern",
    organizationName: "SkyScale Cloud",
    category: "Cloud & Infrastructure",
    workMode: "Hybrid",
    location: "Noida / Hybrid",
    duration: "3 Months • ₹16,000/mo",
    availablePositions: 4,
    applicationDeadline: "2027-02-20",
    description:
      "Automate CI/CD workflows with GitHub Actions, Docker containers, and monitor AWS/Firebase deployments.",
    imageURL:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
  {
    id: "data-engineering-intern",
    title: "Data Engineering & SQL Pipeline Intern",
    organizationName: "DataPulse Labs",
    category: "Data Engineering",
    workMode: "Remote",
    location: "Bengaluru / Remote",
    duration: "4 Months • ₹14,000/mo",
    availablePositions: 7,
    applicationDeadline: "2027-02-25",
    description:
      "Build ETL data pipelines with Python, SQL, and BigQuery to power real-time reporting dashboards.",
    imageURL:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
  {
    id: "electrical-power-intern",
    title: "Electrical & Power Systems Engineering Intern",
    organizationName: "GridSmart Energy",
    category: "Electrical Engineering",
    workMode: "On-site",
    location: "Ahmedabad, Gujarat",
    duration: "6 Months • ₹11,000/mo",
    availablePositions: 5,
    applicationDeadline: "2027-02-28",
    description:
      "Work on solar inverter testing, MATLAB/Simulink power modeling, and substation schematic reviews.",
    imageURL:
      "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
  {
    id: "robotics-automation-intern",
    title: "Robotics & Mechatronics Engineering Intern",
    organizationName: "RoboForge Dynamics",
    category: "Robotics & Automation",
    workMode: "Hybrid",
    location: "Hyderabad, Telangana",
    duration: "6 Months • ₹15,000/mo",
    availablePositions: 4,
    applicationDeadline: "2027-03-05",
    description:
      "Develop ROS2 navigation nodes, PID motor controllers, and sensor fusion modules for autonomous bots.",
    imageURL:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=600&q=75",
    isFallback: true,
  },
];

const PAGE_SIZE = 6;

export default function InternshipListingPage() {
  const [loading, setLoading] = useState(false);
  const [internships, setInternships] = useState(FALLBACK_ENGINEERING_INTERNSHIPS);
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    fetchPublishedInternships()
      .then((list) => {
        if (active && list.length > 0) {
          setInternships(list);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return internships.filter((item) => {
      if (q) {
        const hay = `${item.title || ""} ${item.organizationName || ""} ${item.category || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (modeFilter && item.workMode !== modeFilter) return false;
      return true;
    });
  }, [internships, search, modeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  return (
    <div className="container-page py-10 md:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="neutral">Career Launchpad</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight">Internship Opportunities</h1>
          <p className="text-[var(--text-secondary)]">
            Discover curated internships, submit your application with your academic profile and resume,
            and track status updates from your dashboard.
          </p>
        </div>
        <Link href="/student/internships">
          <Button variant="outline">My Applications</Button>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-4">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search internships by title, organization, or domain..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <Select
          placeholder="All Work Modes"
          value={modeFilter}
          onChange={(e) => {
            setModeFilter(e.target.value);
            setCurrentPage(1);
          }}
          options={WORK_MODES}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No open internships right now"
          description="Published internships created from the Admin Panel will appear here."
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginated.map((item) => (
            <Card key={item.id} hoverable className="flex flex-col overflow-hidden">
              {item.imageURL && (
                <img
                  src={item.imageURL}
                  alt={item.title}
                  className="aspect-video w-full object-cover border-b border-[var(--border-default)]"
                />
              )}
              <CardContent className="flex-1 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">{item.workMode || "Remote"}</Badge>
                  {item.category && <Badge variant="neutral">{item.category}</Badge>}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)] line-clamp-2">
                    {item.title}
                  </h2>
                  <p className="text-sm font-medium text-[var(--text-secondary)]">
                    {item.organizationName || "Ezyknot Partner"}
                  </p>
                </div>

                <p className="text-sm text-[var(--text-secondary)] line-clamp-2">
                  {item.description}
                </p>

                <div className="space-y-1.5 text-xs text-[var(--text-muted)] pt-1">
                  {item.location && (
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {item.location}
                    </p>
                  )}
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Deadline: {formatDisplayDate(item.applicationDeadline)}
                  </p>
                  {item.availablePositions && (
                    <p className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      Openings: {item.availablePositions}
                    </p>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {item.duration}
                </span>
                <Link href={item.isFallback ? "/student/internships" : `/internship/${item.slug || item.id}`}>
                  <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    View &amp; Apply
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-default)] pt-6">
              <p className="text-xs text-[var(--text-muted)]">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} internships
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-8 w-8 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      page === safePage
                        ? "bg-[#102860] text-white"
                        : "border border-[var(--border-default)] bg-white text-[#102860] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
