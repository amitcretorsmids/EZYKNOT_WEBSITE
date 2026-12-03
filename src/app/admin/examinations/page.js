"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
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

const EMPTY_EXAM = {
  name: "",
  slug: "",
  description: "",
  yearsText: "2025, 2024, 2023",
  categoriesText: "General, EWS, OBC-NCL, SC, ST",
  supportsGender: true,
  supportsScore: true,
  supportsState: true,
  status: PUBLISH_STATUS.PUBLISHED,
};

export default function AdminExaminationsPage() {
  const { items, loading, createItem, updateItem, deleteItem } =
    useAdminCollection("examinations");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_EXAM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_EXAM);
    setModalOpen(true);
  };

  const openEdit = (exam) => {
    setEditingId(exam.id);
    setForm({
      name: exam.name || "",
      slug: exam.slug || "",
      description: exam.description || "",
      yearsText: (exam.configuration?.years || [2025, 2024]).join(", "),
      categoriesText: (exam.configuration?.categories || ["General"]).join(", "),
      supportsGender: exam.configuration?.supportsGender !== false,
      supportsScore: exam.configuration?.supportsScore !== false,
      supportsState: exam.configuration?.supportsState !== false,
      status: exam.status || PUBLISH_STATUS.PUBLISHED,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Examination name is required.");
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name),
        description: form.description.trim(),
        status: form.status,
        configuration: {
          years: form.yearsText
            .split(",")
            .map((y) => Number(y.trim()))
            .filter(Number.isFinite),
          categories: form.categoriesText
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean),
          supportsGender: Boolean(form.supportsGender),
          supportsScore: Boolean(form.supportsScore),
          supportsState: Boolean(form.supportsState),
        },
      };
      if (editingId) {
        await updateItem(editingId, payload);
        toast.success("Examination updated.");
      } else {
        await createItem(payload);
        toast.success("Examination created.");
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
          <h1 className="text-2xl font-extrabold tracking-tight">Examination Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Configure entrance exams, years, categories, and predictor form fields dynamically.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Add Examination
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading examinations...</p>
      ) : items.length === 0 ? (
        <EmptyState
          title="No examinations configured"
          description="Add examinations (e.g. JEE Main, BCECE, GATE) for the Rank Predictor."
          action={<Button onClick={openCreate}>Add Examination</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Examination</th>
                <th className="px-4 py-3">Years</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {items.map((ex) => (
                <tr key={ex.id}>
                  <td className="px-4 py-3 font-semibold">{ex.name}</td>
                  <td className="px-4 py-3 text-xs">
                    {(ex.configuration?.years || []).join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={ex.status === PUBLISH_STATUS.PUBLISHED ? "success" : "neutral"}>
                      {ex.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(ex)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[var(--status-danger)]"
                      onClick={() => setDeleteTarget(ex)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
        title={editingId ? "Edit Examination" : "Add Examination"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Examination Name"
            required
            placeholder="e.g. JEE Main"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Input
            label="Years (comma separated)"
            value={form.yearsText}
            onChange={(e) => setForm({ ...form, yearsText: e.target.value })}
          />
          <Input
            label="Categories (comma separated)"
            value={form.categoriesText}
            onChange={(e) => setForm({ ...form, categoriesText: e.target.value })}
          />
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.supportsGender}
                onChange={(e) => setForm({ ...form, supportsGender: e.target.checked })}
              />
              <span>Gender Field</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.supportsScore}
                onChange={(e) => setForm({ ...form, supportsScore: e.target.checked })}
              />
              <span>Score Field</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.supportsState}
                onChange={(e) => setForm({ ...form, supportsState: e.target.checked })}
              />
              <span>State / Domicile</span>
            </label>
          </div>
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={[PUBLISH_STATUS.PUBLISHED, PUBLISH_STATUS.DRAFT]}
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Examination
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Examination"
        description={`Delete "${deleteTarget?.name}"?`}
        onConfirm={async () => {
          await deleteItem(deleteTarget.id);
          toast.success("Deleted.");
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
