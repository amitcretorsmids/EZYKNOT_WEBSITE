"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, FileText, GraduationCap, Search } from "lucide-react";
import { fetchPublishedAcademicResources } from "@/services/publicService";
import { ACADEMIC_RESOURCE_TYPES } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import Input from "@/components/common/Input";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";

const DEFAULT_ACADEMIC_RESOURCES = [
  {
    id: "jee-syllabus-2027",
    title: "JEE Main 2027 Complete Syllabus (Physics, Chemistry, Maths)",
    type: "syllabus",
    category: "JEE Main",
    publicationDate: "2026-12-01",
    description:
      "NTA-updated chapter-wise syllabus and weightage breakdown for JEE Main Session 1 & 2.",
  },
  {
    id: "jee-pyqs-10yr",
    title: "JEE Main Last 10 Years PYQs with Step-by-Step Solutions",
    type: "pyq",
    category: "JEE Main",
    publicationDate: "2026-11-25",
    description:
      "Topic-wise solved previous year question papers from 2016 to 2026 for quick revision.",
  },
  {
    id: "jee-formula-sheets",
    title: "PCM Short Notes & All-Chapter Formula Revision Sheets",
    type: "study-materials",
    category: "JEE Main & Advanced",
    publicationDate: "2026-12-03",
    description:
      "One-page formula sheets for Mechanics, Electrostatics, Organic Chemistry, and Calculus.",
  },
  {
    id: "jee-marks-percentile",
    title: "JEE Main Marks vs Percentile & Expected Cutoff Guide",
    type: "examinations",
    category: "Counselling",
    publicationDate: "2026-12-04",
    description: "Shift-wise expected marks vs percentile trends and qualifying cutoff analysis.",
  },
  {
    id: "josaa-csab-calendar",
    title: "JoSAA & CSAB Counselling Schedule & Document Checklist",
    type: "notices",
    category: "Admissions",
    publicationDate: "2026-12-05",
    description:
      "Important dates, choice-filling tips, and required certificates for IIT/NIT/IIIT admission.",
  },
];

const TYPE_LABEL_MAP = Object.fromEntries(
  ACADEMIC_RESOURCE_TYPES.map((t) => [t.id, t.label])
);

const PAGE_SIZE = 6;

export default function PublicAcademicsPage() {
  const [resources, setResources] = useState(DEFAULT_ACADEMIC_RESOURCES);
  const [activeType, setActiveType] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="container-page py-10 md:py-14 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <Badge variant="neutral">JEE &amp; Engineering Repository</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#102860]">
          Academic Resources
        </h1>
        <p className="text-[var(--text-secondary)]">
          Access JEE Main &amp; Advanced syllabus PDFs, previous year question papers (PYQs),
          formula sheets, and JoSAA counselling notices without signing in.
        </p>
      </div>

      {/* Type Tabs & Search */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setActiveType("all");
              setCurrentPage(1);
            }}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeType === "all"
                ? "bg-[#102860] text-white"
                : "border border-[var(--border-default)] bg-white text-[#102860] hover:bg-[var(--surface-muted)]"
            }`}
          >
            All Resources
          </button>
          {ACADEMIC_RESOURCE_TYPES.map((type) => (
            <button
              key={type.id}
              type="button"
              onClick={() => {
                setActiveType(type.id);
                setCurrentPage(1);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeType === type.id
                  ? "bg-[#102860] text-white"
                  : "border border-[var(--border-default)] bg-white text-[#102860] hover:bg-[var(--surface-muted)]"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        <Input
          placeholder="Search JEE syllabus, PYQs, formula sheets, notices..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          leftIcon={<Search className="h-4 w-4" />}
          wrapperClassName="max-w-md"
        />
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No academic resources found"
          description="Try another filter or search keyword."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginated.map((item) => (
              <Card key={item.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">{TYPE_LABEL_MAP[item.type] || item.type}</Badge>
                    {item.category && <Badge variant="neutral">{item.category}</Badge>}
                    {item.publicationDate && (
                      <span className="text-xs text-[var(--text-muted)]">
                        {formatDisplayDate(item.publicationDate)}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-[#102860]">{item.title}</h2>
                  {item.description && (
                    <p className="text-sm text-[var(--text-secondary)]">{item.description}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-default)]">
                  {item.fileURL ? (
                    <a href={item.fileURL} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" leftIcon={<Download className="h-3.5 w-3.5" />}>
                        Download PDF
                      </Button>
                    </a>
                  ) : item.externalURL ? (
                    <a href={item.externalURL} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="outline" leftIcon={<ExternalLink className="h-3.5 w-3.5" />}>
                        Open Link
                      </Button>
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                      <FileText className="h-3.5 w-3.5" />
                      Upload PDF from Admin Panel → Academics
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="resources"
          />
        </div>
      )}
    </div>
  );
}
