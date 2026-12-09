"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Calculator,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Search,
} from "lucide-react";
import { fetchPublishedAcademicResources } from "@/services/publicService";
import { ACADEMIC_RESOURCE_TYPES } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import Input from "@/components/common/Input";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";
import EmptyState from "@/components/common/EmptyState";

/**
 * Academic Section modeled on the Apna BEU functional reference:
 * Syllabus, PYQs, Results, Academic Calendar, Exam Info, Study Materials, Notifications, Notices,
 * plus an interactive SGPA/CGPA Calculator utility.
 */
const DEFAULT_ACADEMIC_RESOURCES = [
  {
    id: "jee-syllabus-2027",
    title: "JEE Main 2027 Complete Syllabus (Physics, Chemistry, Maths)",
    type: "Syllabus",
    category: "JEE Main",
    publicationDate: "2026-12-01",
    description: "NTA-updated chapter-wise syllabus and weightage breakdown for JEE Main Session 1 & 2.",
  },
  {
    id: "jee-pyqs-10yr",
    title: "JEE Main Last 10 Years PYQs with Step-by-Step Solutions",
    type: "PYQs",
    category: "JEE Main",
    publicationDate: "2026-11-25",
    description: "Topic-wise solved previous year question papers from 2016 to 2026 for quick revision.",
  },
  {
    id: "jee-formula-sheets",
    title: "PCM Short Notes & All-Chapter Formula Revision Sheets",
    type: "Study Material",
    category: "JEE Main & Advanced",
    publicationDate: "2026-12-03",
    description: "One-page formula sheets for Mechanics, Electrostatics, Organic Chemistry, and Calculus.",
  },
  {
    id: "jee-marks-percentile",
    title: "JEE Main Marks vs Percentile & Expected Cutoff Guide",
    type: "Exam Info",
    category: "Counselling",
    publicationDate: "2026-12-04",
    description: "Shift-wise expected marks vs percentile trends and qualifying cutoff analysis.",
  },
  {
    id: "josaa-csab-calendar",
    title: "JoSAA & CSAB Counselling Schedule & Document Checklist",
    type: "Notice",
    category: "Admissions",
    publicationDate: "2026-12-05",
    description: "Important dates, choice-filling tips, and required certificates for IIT/NIT/IIIT admission.",
  },
];

export default function StudentAcademicsPage() {
  const [loading, setLoading] = useState(false);
  const [resources, setResources] = useState(DEFAULT_ACADEMIC_RESOURCES);
  const [activeType, setActiveType] = useState("all");
  const [search, setSearch] = useState("");

  // SGPA Calculator State (Apna BEU student utility)
  const [subjects, setSubjects] = useState([
    { name: "Subject 1", credits: 4, gradePoint: 9 },
    { name: "Subject 2", credits: 3, gradePoint: 8 },
    { name: "Subject 3", credits: 3, gradePoint: 8 },
  ]);

  useEffect(() => {
    let active = true;
    fetchPublishedAcademicResources()
      .then((list) => {
        if (active && list.length > 0) setResources(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((item) => {
      if (activeType !== "all" && item.type !== activeType) return false;
      if (q) {
        const hay = `${item.title || ""} ${item.description || ""} ${item.category || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, activeType, search]);

  const sgpaResult = useMemo(() => {
    let totalCredits = 0;
    let totalWeighted = 0;
    for (const s of subjects) {
      const c = Number(s.credits);
      const g = Number(s.gradePoint);
      if (c > 0 && g >= 0) {
        totalCredits += c;
        totalWeighted += c * g;
      }
    }
    return totalCredits > 0 ? (totalWeighted / totalCredits).toFixed(2) : "0.00";
  }, [subjects]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Badge variant="neutral">Apna BEU Academic Reference</Badge>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Academic Hub & Resources
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Access syllabus PDFs, previous year question papers (PYQs), examination notices,
          results, academic calendars, study materials, and SGPA calculator.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveType("all")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            activeType === "all"
              ? "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
              : "border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
          }`}
        >
          All Resources
        </button>
        {ACADEMIC_RESOURCE_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveType(t.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeType === t.id
                ? "bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]"
                : "border border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        {/* Resources List */}
        <div className="xl:col-span-8 space-y-4">
          <Input
            placeholder="Search by title, branch, semester, or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />

          {loading ? (
            <p className="text-sm text-[var(--text-muted)]">Loading academic resources...</p>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No academic resources in this section yet"
              description="Admins can upload syllabus PDFs, PYQs, results, and university notices via Academic Management."
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <Card key={item.id} className="p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">{item.type}</Badge>
                        {item.category && <Badge variant="neutral">{item.category}</Badge>}
                        <span className="text-xs text-[var(--text-muted)]">
                          {formatDisplayDate(item.publicationDate)}
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-[var(--text-secondary)]">{item.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.fileURL && (
                        <a href={item.fileURL} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" leftIcon={<Download className="h-3.5 w-3.5" />}>
                            PDF
                          </Button>
                        </a>
                      )}
                      {item.externalURL && (
                        <a href={item.externalURL} target="_blank" rel="noopener noreferrer">
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                          >
                            Open Link
                          </Button>
                        </a>
                      )}
                      {!item.fileURL && !item.externalURL && (
                        <Badge variant="neutral">
                          <FileText className="h-3 w-3" /> Notice
                        </Badge>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* SGPA / Grade Calculator Utility */}
        <div className="xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Calculator className="h-4 w-4" />
                <span>SGPA Calculator</span>
              </CardTitle>
              <CardDescription>
                Quick semester grade point calculator for engineering students.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-[var(--radius-md)] bg-[var(--surface-muted)] p-4 text-center">
                <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Estimated SGPA
                </p>
                <p className="text-3xl font-extrabold text-[var(--text-primary)]">{sgpaResult}</p>
              </div>

              <div className="space-y-2.5">
                {subjects.map((sub, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={sub.name}
                      onChange={(e) => {
                        const next = [...subjects];
                        next[idx].name = e.target.value;
                        setSubjects(next);
                      }}
                      className="col-span-6 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] px-2.5 text-xs"
                      aria-label="Subject name"
                    />
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={sub.credits}
                      onChange={(e) => {
                        const next = [...subjects];
                        next[idx].credits = e.target.value;
                        setSubjects(next);
                      }}
                      placeholder="Cr"
                      title="Credits"
                      className="col-span-3 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] px-2 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step="0.5"
                      value={sub.gradePoint}
                      onChange={(e) => {
                        const next = [...subjects];
                        next[idx].gradePoint = e.target.value;
                        setSubjects(next);
                      }}
                      placeholder="GP"
                      title="Grade Point (0-10)"
                      className="col-span-3 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] px-2 text-xs"
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() =>
                    setSubjects((prev) => [
                      ...prev,
                      { name: `Subject ${prev.length + 1}`, credits: 3, gradePoint: 8 },
                    ])
                  }
                >
                  + Add Subject
                </Button>
                {subjects.length > 1 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSubjects((prev) => prev.slice(0, -1))}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
