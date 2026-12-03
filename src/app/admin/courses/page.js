"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search, Upload } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { queryCollection } from "@/lib/firebase/firestore";
import { uploadFileToCloudflare } from "@/lib/storage/upload";
import { COURSE_LEVELS, COURSE_MODES, COURSE_TYPES, PUBLISH_STATUS } from "@/constants/enums";
import { slugify, formatCurrencyINR } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Textarea from "@/components/common/Textarea";
import Badge from "@/components/common/Badge";
import Modal from "@/components/common/Modal";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import RichTextEditor from "@/components/forms/RichTextEditor";
import { Card } from "@/components/common/Card";

const EMPTY_COURSE = {
  title: "",
  slug: "",
  shortDescription: "",
  overview: "",
  description: "",
  categoryId: "",
  categoryName: "",
  duration: "",
  level: "Beginner",
  mode: "Online Live",
  type: "Certification",
  price: 0,
  discountedPrice: "",
  eligibility: "",
  thumbnailURL: "",
  bannerURL: "",
  featured: false,
  status: PUBLISH_STATUS.DRAFT,
  displayOrder: 1,
  instructorName: "",
  instructorTitle: "",
  objectivesText: "",
  outcomesText: "",
  curriculumJson: "[]",
};

export default function AdminCoursesPage() {
  const {
    paginatedItems,
    loading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
    totalPages,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminCollection("courses", { searchFields: ["title", "categoryName", "slug"] });

  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [uploadingField, setUploadingField] = useState("");

  useEffect(() => {
    queryCollection("categories").then(setCategories).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_COURSE);
    setModalOpen(true);
  };

  const openEdit = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title || "",
      slug: course.slug || "",
      shortDescription: course.shortDescription || "",
      overview: course.overview || "",
      description: course.description || "",
      categoryId: course.categoryId || "",
      categoryName: course.categoryName || "",
      duration: course.duration || "",
      level: course.level || "Beginner",
      mode: course.mode || "Online Live",
      type: course.type || "Certification",
      price: course.price ?? 0,
      discountedPrice: course.discountedPrice ?? "",
      eligibility: course.eligibility || "",
      thumbnailURL: course.thumbnailURL || "",
      bannerURL: course.bannerURL || "",
      featured: Boolean(course.featured),
      status: course.status || PUBLISH_STATUS.DRAFT,
      displayOrder: course.displayOrder ?? 1,
      instructorName: course.instructor?.name || "",
      instructorTitle: course.instructor?.title || "",
      objectivesText: (course.objectives || []).join("\n"),
      outcomesText: (course.outcomes || []).join("\n"),
      curriculumJson: JSON.stringify(course.curriculum || [], null, 2),
    });
    setModalOpen(true);
  };

  const handleUploadImage = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const uploaded = await uploadFileToCloudflare(file, { folder: "courses", kind: "image" });
      setForm((prev) => ({ ...prev, [field]: uploaded.url }));
      toast.success("Image uploaded to Cloudflare R2!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingField("");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Course title is required.");
      return;
    }

    let parsedCurriculum = [];
    try {
      parsedCurriculum = JSON.parse(form.curriculumJson || "[]");
    } catch {
      toast.error("Curriculum must be valid JSON array.");
      return;
    }

    setSaving(true);
    try {
      const cat = categories.find((c) => c.id === form.categoryId);
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        shortDescription: form.shortDescription.trim(),
        overview: form.overview.trim(),
        description: form.description,
        categoryId: form.categoryId,
        categoryName: cat?.name || form.categoryName || "",
        duration: form.duration.trim(),
        level: form.level,
        mode: form.mode,
        type: form.type,
        price: Number(form.price || 0),
        discountedPrice:
          form.discountedPrice !== "" ? Number(form.discountedPrice) : null,
        eligibility: form.eligibility.trim(),
        thumbnailURL: form.thumbnailURL.trim(),
        bannerURL: form.bannerURL.trim(),
        featured: Boolean(form.featured),
        status: form.status,
        displayOrder: Number(form.displayOrder || 1),
        instructor: {
          name: form.instructorName.trim(),
          title: form.instructorTitle.trim(),
        },
        objectives: form.objectivesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        outcomes: form.outcomesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        curriculum: Array.isArray(parsedCurriculum) ? parsedCurriculum : [],
      };

      if (editingId) {
        await updateItem(editingId, payload);
        toast.success("Course updated.");
      } else {
        await createItem(payload);
        toast.success("Course created.");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (course) => {
    const nextStatus =
      course.status === PUBLISH_STATUS.PUBLISHED
        ? PUBLISH_STATUS.DRAFT
        : PUBLISH_STATUS.PUBLISHED;
    await updateItem(course.id, { status: nextStatus });
    toast.success(`Course marked ${nextStatus}.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Course Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Create, edit, publish, and organize courses with Cloudflare R2 media uploads.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Add Course
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <Select
          placeholder="All Statuses"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[PUBLISH_STATUS.PUBLISHED, PUBLISH_STATUS.DRAFT, PUBLISH_STATUS.ARCHIVED]}
        />
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading courses...</p>
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          title="No courses found"
          description="Add your first course to populate the Ezyknot catalog."
          action={<Button onClick={openCreate}>Add Course</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {paginatedItems.map((course) => (
                <tr key={course.id} className="hover:bg-[var(--surface-muted)]/30">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[var(--text-primary)]">{course.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {course.level} • {course.duration || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">
                    {course.categoryName || "Unassigned"}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {formatCurrencyINR(course.discountedPrice ?? course.price)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => togglePublish(course)}
                      className="cursor-pointer"
                      title="Click to toggle publish status"
                    >
                      <Badge
                        variant={
                          course.status === PUBLISH_STATUS.PUBLISHED ? "success" : "neutral"
                        }
                      >
                        {course.status}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(course)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-[var(--status-danger)]"
                        onClick={() => setDeleteTarget(course)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-[var(--text-muted)]">
            Page {page} of {totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Course" : "Create New Course"}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Course Title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Input
              label="URL Slug"
              placeholder="auto-generated-from-title"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
          </div>

          <Input
            label="Short Description"
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Select
              label="Level"
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              options={COURSE_LEVELS}
            />
            <Select
              label="Mode"
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              options={COURSE_MODES}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Select
              label="Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={COURSE_TYPES}
            />
            <Input
              label="Duration"
              placeholder="e.g. 12 Weeks"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
            <Input
              label="Price (INR)"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <Input
              label="Discounted Price"
              type="number"
              value={form.discountedPrice}
              onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Input
                label="Thumbnail URL"
                value={form.thumbnailURL}
                onChange={(e) => setForm({ ...form, thumbnailURL: e.target.value })}
              />
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-[var(--brand-primary)]">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === "thumbnailURL" ? "Uploading..." : "Upload Thumbnail to R2"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleUploadImage(e, "thumbnailURL")}
                />
              </label>
            </div>
            <div className="space-y-1.5">
              <Input
                label="Banner URL"
                value={form.bannerURL}
                onChange={(e) => setForm({ ...form, bannerURL: e.target.value })}
              />
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-[var(--brand-primary)]">
                <Upload className="h-3.5 w-3.5" />
                {uploadingField === "bannerURL" ? "Uploading..." : "Upload Banner to R2"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleUploadImage(e, "bannerURL")}
                />
              </label>
            </div>
          </div>

          <RichTextEditor
            label="Detailed Description"
            value={form.description}
            onChange={(html) => setForm((prev) => ({ ...prev, description: html }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Textarea
              label="Objectives (one per line)"
              rows={3}
              value={form.objectivesText}
              onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
            />
            <Textarea
              label="Learning Outcomes (one per line)"
              rows={3}
              value={form.outcomesText}
              onChange={(e) => setForm({ ...form, outcomesText: e.target.value })}
            />
          </div>

          <Textarea
            label="Curriculum Modules (JSON array: [{ title, duration, lessons: [] }])"
            rows={4}
            value={form.curriculumJson}
            onChange={(e) => setForm({ ...form, curriculumJson: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[PUBLISH_STATUS.DRAFT, PUBLISH_STATUS.PUBLISHED, PUBLISH_STATUS.ARCHIVED]}
            />
            <Input
              label="Display Order"
              type="number"
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
            />
            <label className="flex items-center gap-2 pt-5 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4"
              />
              <span>Featured Course</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingId ? "Update Course" : "Create Course"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Course"
        description={`Delete "${deleteTarget?.title}" permanently?`}
        onConfirm={async () => {
          await deleteItem(deleteTarget.id);
          toast.success("Course deleted.");
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
