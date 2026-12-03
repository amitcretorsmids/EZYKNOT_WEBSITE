"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FolderTree, ArrowRight } from "lucide-react";
import { fetchPublishedCategories } from "@/services/publicService";
import { Card, CardContent } from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import EmptyState from "@/components/common/EmptyState";
import { CardSkeleton } from "@/components/common/Skeleton";

export default function CategoriesPage() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;
    fetchPublishedCategories()
      .then((list) => {
        if (active) setCategories(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="container-page py-10 md:py-14 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Course Categories</h1>
        <p className="text-[var(--text-secondary)]">
          Browse Ezyknot programs grouped by subject domain and specialization.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No categories published yet"
          description="Administrators can create, order, and publish categories from the Admin Panel."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/categories/${cat.slug || cat.id}`}>
              <Card hoverable className="h-full overflow-hidden flex flex-col">
                {cat.imageURL ? (
                  <img
                    src={cat.imageURL}
                    alt={cat.name}
                    className="h-44 w-full object-cover border-b border-[var(--border-default)]"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center bg-[var(--surface-muted)] border-b border-[var(--border-default)] text-[var(--text-muted)]">
                    <FolderTree className="h-10 w-10" />
                  </div>
                )}
                <CardContent className="flex-1 flex flex-col justify-between p-5 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">{cat.name}</h2>
                      {cat.featured && <Badge variant="warning">Featured</Badge>}
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] line-clamp-3">
                      {cat.description || "Explore courses under this category."}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-primary)]">
                    Explore Category <ArrowRight className="h-4 w-4" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
