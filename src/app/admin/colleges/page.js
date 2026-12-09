"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { PUBLISH_STATUS } from "@/constants/enums";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Textarea from "@/components/common/Textarea";
import Badge from "@/components/common/Badge";
import Modal from "@/components/common/Modal";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

const EMPTY_COLLEGE = {
  name: "",
  shortName: "",
  type: "IIT",
  nirfRank: "",
  rating: "4.5",
  estd: "",
  location: "",
  state: "",
  feesPerYear: "",
  avgPackage: "",
  seats: "",
  closingRank: "",
  img: "",
  website: "",
  description: "",
  coursesText: "B.Tech Computer Science, B.Tech Electronics, B.Tech Mechanical",
  status: PUBLISH_STATUS.PUBLISHED,
};

export default function AdminCollegesPage() {
  const { paginatedItems, loading, search, setSearch, createItem, updateItem, deleteItem } =
    useAdminCollection("colleges", { searchFields: ["name", "location", "state"] });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_COLLEGE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_COLLEGE);
    setModalOpen(true);
  };

  const openEdit = (col) => {
    setEditingId(col.id);
    setForm({
      name: col.name || "",
      shortName: col.shortName || "",
      type: col.type || "IIT",
      nirfRank: col.nirfRank ? String(col.nirfRank) : "",
      rating: col.rating ? String(col.rating) : "4.5",
      estd: col.estd ? String(col.estd) : "",
      location: col.location || col.city || "",
      state: col.state || "",
      feesPerYear: col.feesPerYear || "",
      avgPackage: col.avgPackage || "",
      seats: col.seats ? String(col.seats) : "",
      closingRank: col.closingRank || "",
      img: col.img || "",
      website: col.website || "",
      description: col.description || "",
      coursesText: (col.courses || col.branches || []).join(", "),
      status: col.status || PUBLISH_STATUS.PUBLISHED,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("College name is required.");
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        shortName: form.shortName.trim() || form.name.trim(),
        type: form.type || "IIT",
        nirfRank: form.nirfRank ? Number(form.nirfRank) : null,
        rating: form.rating ? Number(form.rating) : 4.5,
        estd: form.estd ? Number(form.estd) : null,
        location: form.location.trim(),
        city: form.location.trim(),
        state: form.state.trim(),
        feesPerYear: form.feesPerYear.trim(),
        avgPackage: form.avgPackage.trim(),
        seats: form.seats ? Number(form.seats) : null,
        closingRank: form.closingRank.trim(),
        img: form.img.trim(),
        website: form.website.trim(),
        description: form.description.trim(),
        courses: form.coursesText
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        status: form.status,
      };
      if (editingId) {
        await updateItem(editingId, payload);
        toast.success("College updated.");
      } else {
        await createItem(payload);
        toast.success("College added.");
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
          <h1 className="text-2xl font-extrabold tracking-tight">College Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage colleges, locations, states, and academic programs for the Rank Predictor.
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Add College
        </Button>
      </div>

      <Input
        placeholder="Search colleges..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading colleges...</p>
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          title="No colleges added"
          description="Add colleges to link them with Rank Predictor cutoff datasets."
          action={<Button onClick={openCreate}>Add College</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">College Name</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {paginatedItems.map((col) => (
                <tr key={col.id}>
                  <td className="px-4 py-3 font-semibold">{col.name}</td>
                  <td className="px-4 py-3 text-xs">
                    {col.location} {col.state ? `(${col.state})` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={col.status === PUBLISH_STATUS.PUBLISHED ? "success" : "neutral"}>
                      {col.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(col)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[var(--status-danger)]"
                      onClick={() => setDeleteTarget(col)}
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
        title={editingId ? "Edit College" : "Add College"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="College Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Short Name (e.g. IIT Bombay)"
              value={form.shortName}
              onChange={(e) => setForm({ ...form, shortName: e.target.value })}
            />
            <Select
              label="Institute Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              options={["IIT", "NIT", "IIIT", "GFTI"]}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="NIRF Rank"
              type="number"
              value={form.nirfRank}
              onChange={(e) => setForm({ ...form, nirfRank: e.target.value })}
            />
            <Input
              label="Rating (e.g. 4.6)"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: e.target.value })}
            />
            <Input
              label="Estd. Year"
              type="number"
              value={form.estd}
              onChange={(e) => setForm({ ...form, estd: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="City / Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              label="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Input
              label="Fees / Yr (e.g. ₹2,09,000)"
              value={form.feesPerYear}
              onChange={(e) => setForm({ ...form, feesPerYear: e.target.value })}
            />
            <Input
              label="Avg Pkg (e.g. ₹21.5L)"
              value={form.avgPackage}
              onChange={(e) => setForm({ ...form, avgPackage: e.target.value })}
            />
            <Input
              label="Seats"
              type="number"
              value={form.seats}
              onChange={(e) => setForm({ ...form, seats: e.target.value })}
            />
            <Input
              label="Closing Rank"
              value={form.closingRank}
              onChange={(e) => setForm({ ...form, closingRank: e.target.value })}
            />
          </div>
          <Input
            label="Image URL (optional)"
            value={form.img}
            onChange={(e) => setForm({ ...form, img: e.target.value })}
          />
          <Input
            label="Website"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
          />
          <Input
            label="Courses / Programs (comma separated)"
            value={form.coursesText}
            onChange={(e) => setForm({ ...form, coursesText: e.target.value })}
          />
          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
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
              Save College
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete College"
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
