"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search, Upload } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { uploadFileToCloudflare } from "@/lib/storage/upload";
import { ACADEMIC_RESOURCE_TYPES, PUBLISH_STATUS } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Textarea from "@/components/common/Textarea";
import Badge from "@/components/common/Badge";
import Modal from "@/components/common/Modal";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

const EMPTY_RESOURCE = {
  title: "",
  description: "",
  type: "syllabus",
  category: "",
  fileURL: "",
  externalURL: "",
  publicationDate: new Date().toISOString().slice(0, 10),
  status: PUBLISH_STATUS.PUBLISHED,
};

export default function AdminAcademicsPage() {
  const {
    paginatedItems,
    loading,
    search,
    setSearch,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminCollection("academicResources", {
    searchFields: ["title", "type", "category"],
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_RESOURCE);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_RESOURCE);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      description: item.description || "",
      type: item.type || "syllabus",
      category: item.category || "",
      fileURL: item.fileURL || "",
      externalURL: item.externalURL || "",
      publicationDate: item.publicationDate
        ? String(item.publicationDate).slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      status: item.status || PUBLISH_STATUS.PUBLISHED,
    });
    setModalOpen(true);
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadFileToCloudflare(file, { folder: "academics", kind: "pdf" });
      setForm((prev) => ({ ...prev, fileURL: uploaded.url }));
      toast.success("PDF uploaded to Cloudflare R2!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
      };
      if (editingId) {
        await updateItem(editingId, payload);
        toast.success("Resource updated.");
      } else {
        await createItem(payload);
        toast.success("Resource created.");
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Academic Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage syllabus, PYQs, results, academic calendars, notices, and study PDFs.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Add Academic Resource
        </Button>
      </div>

      <Input
        placeholder="Search academic notices or PDFs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading academic resources...</p>
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          title="No academic resources published"
          description="Upload syllabus PDFs, PYQs, exam notices, and study materials."
          action={<Button onClick={openCreate}>Add Resource</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Branch / Sem</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {paginatedItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold">{item.title}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{item.type}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs">{item.category || "—"}</td>
                  <td className="px-4 py-3 text-xs">{formatDisplayDate(item.publicationDate)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={item.status === PUBLISH_STATUS.PUBLISHED ? "success" : "neutral"}
                    >
                      {item.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(item)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-[var(--status-danger)]"
                        onClick={() => setDeleteTarget(item)}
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
        title={editingId ? "Edit Academic Resource" : "Add Academic Resource"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Resource Section"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={ACADEMIC_RESOURCE_TYPES.map((t) => ({ value: t.id, label: t.label }))}
              placeholder=""
            />
            <Input
              label="Branch / Semester"
              placeholder="e.g. CSE - Sem 5"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <Input
              label="Publication Date"
              type="date"
              value={form.publicationDate}
              onChange={(e) => setForm({ ...form, publicationDate: e.target.value })}
            />
          </div>
          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="space-y-1.5">
            <Input
              label="PDF URL (Cloudflare R2)"
              value={form.fileURL}
              onChange={(e) => setForm({ ...form, fileURL: e.target.value })}
            />
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-[var(--brand-primary)]">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading PDF..." : "Upload PDF to Cloudflare R2"}
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={handlePdfUpload}
              />
            </label>
          </div>
          <Input
            label="External Portal URL (Optional)"
            value={form.externalURL}
            onChange={(e) => setForm({ ...form, externalURL: e.target.value })}
          />
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={[PUBLISH_STATUS.PUBLISHED, PUBLISH_STATUS.DRAFT]}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Resource
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Resource"
        description={`Delete "${deleteTarget?.title}"?`}
        onConfirm={async () => {
          await deleteItem(deleteTarget.id);
          toast.success("Resource deleted.");
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
