import Link from "next/link";
import { Clock, BarChart3, Monitor, Star, ArrowRight, BookOpen, Award } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import { formatCurrencyINR } from "@/lib/utils/format";

export default function CourseCard({ course }) {
  const hasDiscount =
    typeof course.discountedPrice === "number" &&
    course.discountedPrice >= 0 &&
    course.discountedPrice < Number(course.price || 0);

  return (
    <Card hoverable className="group flex flex-col overflow-hidden h-full">
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--surface-muted)] border-b border-[var(--border-default)]">
        {course.thumbnailURL ? (
          <img
            src={course.thumbnailURL}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
            <BookOpen className="h-9 w-9" />
            <span className="text-[11px] font-medium uppercase tracking-wider">
              {course.type || "Program"}
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {course.categoryName && (
            <Badge variant="primary" className="shadow-xs">
              {course.categoryName}
            </Badge>
          )}
          {course.featured && <Badge variant="warning">Trending</Badge>}
        </div>
        {course.type && (
          <div className="absolute bottom-2.5 right-2.5">
            <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
              <Award className="h-3 w-3" />
              {course.type}
            </span>
          </div>
        )}
      </div>

      <CardContent className="flex-1 flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1 font-medium">
            <BarChart3 className="h-3.5 w-3.5" />
            {course.level || "All Levels"}
          </span>
          {course.rating ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {Number(course.rating).toFixed(1)}
            </span>
          ) : null}
        </div>

        <h3 className="text-base font-bold text-[var(--text-primary)] line-clamp-2 leading-snug group-hover:text-[var(--brand-primary)] transition-colors">
          {course.title}
        </h3>

        <p className="text-sm text-[var(--text-secondary)] line-clamp-2 flex-1">
          {course.shortDescription || "Structured curriculum, hands-on learning, and verified certification."}
        </p>

        {/* Intellipaat-style compact metrics strip */}
        <div className="grid grid-cols-2 gap-2 rounded-[var(--radius-md)] bg-[var(--surface-muted)]/65 px-3 py-2 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            {course.duration || "Self-Paced"}
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <Monitor className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            {course.mode || "Online"}
          </span>
        </div>
      </CardContent>

      <CardFooter className="bg-[var(--surface-background)]/60">
        <div className="flex items-baseline gap-2">
          <span className="text-base font-extrabold text-[var(--text-primary)]">
            {hasDiscount
              ? formatCurrencyINR(course.discountedPrice)
              : formatCurrencyINR(course.price)}
          </span>
          {hasDiscount && (
            <span className="text-xs line-through text-[var(--text-muted)]">
              {formatCurrencyINR(course.price)}
            </span>
          )}
        </div>
        <Link href={course.isFallback ? "/student/courses" : `/courses/${course.slug || course.id}`}>
          <Button size="sm" variant="primary" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
            View Program
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
