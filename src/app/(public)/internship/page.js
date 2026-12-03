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

export default function InternshipListingPage() {
  const [loading, setLoading] = useState(true);
  const [internships, setInternships] = useState([]);
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("");

  useEffect(() => {
    let active = true;
    fetchPublishedInternships()
      .then((list) => {
        if (active) setInternships(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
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
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <Select
          placeholder="All Work Modes"
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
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
                <Link href={`/internship/${item.slug || item.id}`}>
                  <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    View & Apply
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
