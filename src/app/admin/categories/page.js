"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search, Upload } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { queryCollection, where, limit } from "@/lib/firebase/firestore";
import { uploadFileToCloudflare } from "@/lib/storage/upload";
import { PUBLISH_STATUS } from "@/constants/enums";
import { slugify } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Textarea from "@/components/common/Textarea";
import Badge from "@/components/common/Badge";
import Modal from "@/components/common/Modal";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

const EMPTY_CATEGORY = {
  name: "",
  slug: "",
  description: "",
  imageURL: "",
  displayOrder: 1,
  featured: false,
  status: PUBLISH_STATUS.PUBLISHED,
};

export default function AdminCategoriesPage() {
  const {
    paginatedItems,
    loading,
    search,
    setSearch,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminCollection("categories", { searchFields: ["name", "slug"] });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CATEGORY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_CATEGORY);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name || "",
      slug: cat.slug || "",
      description: cat.description || "",
      imageURL: cat.imageURL || "",
      displayOrder: cat.displayOrder ?? 1,
      featured: Boolean(cat.featured),
      status: cat.status || PUBLISH_STATUS.PUBLISHED,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadFileToCloudflare(file, {
        folder: "categories",
        kind: "image",
      });
      setForm((prev) => ({ ...prev, imageURL: uploaded.url }));
      toast.success("Category image uploaded to R2!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Category name is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name),
        description: form.description.trim(),
        imageURL: form.imageURL.trim(),
        displayOrder: Number(form.displayOrder || 1),
        featured: Boolean(form.featured),
        status: form.status,
      };
      if (editingId) {
        await updateItem(editingId, payload);
        toast.success("Category updated.");
      } else {
        await createItem(payload);
        toast.success("Category created.");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Prevent accidental deletion of categories with linked courses
  const handleSafeDelete = async () => {
    if (!deleteTarget) return;
    const linkedCourses = await queryCollection("courses", [
      where("categoryId", "==", deleteTarget.id),
      limit(1),
    ]);
    if (linkedCourses.length > 0) {
      toast.error(
        `Cannot delete "${deleteTarget.name}" because courses are assigned to it. Reassign those courses first.`
      );
      setDeleteTarget(null);
      return;
    }
    await deleteItem(deleteTarget.id);
    toast.success("Category deleted.");
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Category Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Organize courses into categories with display order and safe deletion protection.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Add Category
        </Button>
      </div>

      <Input
        placeholder="Search categories..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading categories...</p>
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          title="No categories created"
          description="Create categories so courses can be organized cleanly."
          action={<Button onClick={openCreate}>Create Category</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {paginatedItems.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-4 py-3 font-mono text-xs">{cat.displayOrder ?? 1}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{cat.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">/{cat.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    {cat.featured ? <Badge variant="warning">Featured</Badge> : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={cat.status === PUBLISH_STATUS.PUBLISHED ? "success" : "neutral"}
                    >
                      {cat.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(cat)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-[var(--status-danger)]"
                        onClick={() => setDeleteTarget(cat)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Category" : "Create Category"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Category Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Slug"
            placeholder="auto-generated"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="space-y-1.5">
            <Input
              label="Image URL"
              value={form.imageURL}
              onChange={(e) => setForm({ ...form, imageURL: e.target.value })}
            />
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-[var(--brand-primary)]">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading..." : "Upload Image to Cloudflare R2"}
              <input type="file" accept="image/*" className="sr-only" onChange={handleImageUpload} />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <Input
              label="Display Order"
              type="number"
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[PUBLISH_STATUS.PUBLISHED, PUBLISH_STATUS.DRAFT]}
            />
            <label className="flex items-center gap-2 pt-5 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              />
              <span>Featured</span>
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Category
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        description={`Attempt to delete "${deleteTarget?.name}"? Deletion is blocked if courses reference it.`}
        onConfirm={handleSafeDelete}
      />
    </div>
  );
}
