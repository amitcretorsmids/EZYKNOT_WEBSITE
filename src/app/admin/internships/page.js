"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { PUBLISH_STATUS, WORK_MODES } from "@/constants/enums";
import { slugify, formatDisplayDate } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Textarea from "@/components/common/Textarea";
import Badge from "@/components/common/Badge";
import Modal from "@/components/common/Modal";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

const EMPTY_INTERNSHIP = {
  title: "",
  slug: "",
  organizationName: "Ezyknot",
  category: "",
  duration: "8 Weeks",
  eligibility: "",
  skillsText: "",
  workMode: "Remote",
  location: "Remote",
  applicationDeadline: "",
  availablePositions: 5,
  description: "",
  status: PUBLISH_STATUS.PUBLISHED,
};

export default function AdminInternshipsPage() {
  const {
    paginatedItems,
    loading,
    search,
    setSearch,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminCollection("internships", {
    searchFields: ["title", "organizationName", "category"],
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_INTERNSHIP);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_INTERNSHIP);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      title: item.title || "",
      slug: item.slug || "",
      organizationName: item.organizationName || "",
      category: item.category || "",
      duration: item.duration || "",
      eligibility: item.eligibility || "",
      skillsText: Array.isArray(item.skills) ? item.skills.join(", ") : "",
      workMode: item.workMode || "Remote",
      location: item.location || "",
      applicationDeadline: item.applicationDeadline
        ? String(item.applicationDeadline).slice(0, 10)
        : "",
      availablePositions: item.availablePositions ?? 1,
      description: item.description || "",
      status: item.status || PUBLISH_STATUS.PUBLISHED,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Internship title is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugify(form.title),
        organizationName: form.organizationName.trim(),
        category: form.category.trim(),
        duration: form.duration.trim(),
        eligibility: form.eligibility.trim(),
        skills: form.skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        workMode: form.workMode,
        location: form.location.trim(),
        applicationDeadline: form.applicationDeadline || null,
        availablePositions: Number(form.availablePositions || 1),
        description: form.description.trim(),
        status: form.status,
      };
      if (editingId) {
        await updateItem(editingId, payload);
        toast.success("Internship updated.");
      } else {
        await createItem(payload);
        toast.success("Internship created.");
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
          <h1 className="text-2xl font-extrabold tracking-tight">Internship Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Create, publish, and manage internship deadlines and eligibility requirements.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Add Internship
        </Button>
      </div>

      <Input
        placeholder="Search internships..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading internships...</p>
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          title="No internships posted"
          description="Publish internship opportunities for students to apply."
          action={<Button onClick={openCreate}>Post Internship</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Mode / Duration</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {paginatedItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">{item.organizationName}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {item.workMode} • {item.duration}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {formatDisplayDate(item.applicationDeadline)}
                  </td>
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
        title={editingId ? "Edit Internship" : "Create Internship"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Internship Title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Input
              label="Organization Name"
              value={form.organizationName}
              onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Category"
              placeholder="Web Dev, AI, Marketing..."
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <Select
              label="Work Mode"
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              options={WORK_MODES}
            />
            <Input
              label="Duration"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              label="Deadline"
              type="date"
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
            />
            <Input
              label="Openings"
              type="number"
              value={form.availablePositions}
              onChange={(e) => setForm({ ...form, availablePositions: e.target.value })}
            />
          </div>
          <Input
            label="Required Skills (comma separated)"
            value={form.skillsText}
            onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
          />
          <Input
            label="Eligibility"
            value={form.eligibility}
            onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
          />
          <Textarea
            label="Description"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Select
            label="Status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={[PUBLISH_STATUS.PUBLISHED, PUBLISH_STATUS.DRAFT, PUBLISH_STATUS.ARCHIVED]}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Internship
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Internship"
        description={`Delete "${deleteTarget?.title}"?`}
        onConfirm={async () => {
          await deleteItem(deleteTarget.id);
          toast.success("Internship deleted.");
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
