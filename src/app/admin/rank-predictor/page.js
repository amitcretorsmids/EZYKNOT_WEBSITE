"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2, Upload, Search } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { queryCollection } from "@/lib/firebase/firestore";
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

const EMPTY_CUTOFF = {
  examinationId: "",
  examinationYear: 2025,
  collegeId: "",
  collegeName: "",
  collegeLocation: "",
  courseName: "",
  category: "General",
  gender: "All",
  quota: "All India",
  state: "All India",
  openingRank: "",
  closingRank: "",
  status: PUBLISH_STATUS.PUBLISHED,
};

export default function AdminRankPredictorPage() {
  const { paginatedItems, loading, search, setSearch, createItem, deleteItem, refresh } =
    useAdminCollection("cutoffRecords", {
      searchFields: ["collegeName", "courseName", "category"],
    });

  const [exams, setExams] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_CUTOFF);
  const [jsonInput, setJsonInput] = useState("[]");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    Promise.all([
      queryCollection("examinations").catch(() => []),
      queryCollection("colleges").catch(() => []),
    ]).then(([ex, col]) => {
      setExams(ex);
      setColleges(col);
    });
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.examinationId || !form.collegeName || !form.closingRank) {
      return toast.error("Examination, college, and closing rank are required.");
    }
    setSaving(true);
    try {
      await createItem({
        ...form,
        examinationYear: Number(form.examinationYear),
        openingRank: form.openingRank ? Number(form.openingRank) : null,
        closingRank: Number(form.closingRank),
      });
      toast.success("Cutoff record added.");
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    let parsed;
    try {
      parsed = JSON.parse(jsonInput);
      if (!Array.isArray(parsed)) throw new Error("JSON must be an array of cutoff records.");
    } catch (err) {
      return toast.error(err.message);
    }
    setSaving(true);
    try {
      for (const row of parsed) {
        await createItem({
          examinationId: row.examinationId || form.examinationId,
          examinationYear: Number(row.examinationYear || 2025),
          collegeId: row.collegeId || "",
          collegeName: row.collegeName || "",
          collegeLocation: row.collegeLocation || "",
          courseName: row.courseName || "",
          category: row.category || "General",
          gender: row.gender || "All",
          quota: row.quota || "All India",
          state: row.state || "All India",
          openingRank: row.openingRank ? Number(row.openingRank) : null,
          closingRank: Number(row.closingRank),
          status: row.status || PUBLISH_STATUS.PUBLISHED,
        });
      }
      toast.success(`Imported ${parsed.length} cutoff records.`);
      setImportOpen(false);
      await refresh();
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
          <h1 className="text-2xl font-extrabold tracking-tight">Rank Predictor Cutoffs</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage historical cutoff datasets used by the Rank Predictor engine.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setImportOpen(true)}
            leftIcon={<Upload className="h-4 w-4" />}
          >
            Bulk Import JSON
          </Button>
          <Button onClick={() => setModalOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
            Add Cutoff Record
          </Button>
        </div>
      </div>

      <Input
        placeholder="Search by college, course, or category..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading cutoff dataset...</p>
      ) : paginatedItems.length === 0 ? (
        <EmptyState
          title="No cutoff records yet"
          description="Add individual cutoff records or bulk import JSON datasets."
          action={<Button onClick={() => setModalOpen(true)}>Add Cutoff Record</Button>}
        />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">College & Course</th>
                <th className="px-4 py-3">Year / Category</th>
                <th className="px-4 py-3">Opening - Closing</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {paginatedItems.map((rec) => (
                <tr key={rec.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{rec.collegeName}</p>
                    <p className="text-xs text-[var(--text-muted)]">{rec.courseName}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {rec.examinationYear} • {rec.category} ({rec.quota})
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {rec.openingRank || "—"} – {rec.closingRank}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={rec.status === PUBLISH_STATUS.PUBLISHED ? "success" : "neutral"}>
                      {rec.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[var(--status-danger)]"
                      onClick={() => setDeleteTarget(rec)}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Cutoff Record" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Examination"
              required
              value={form.examinationId}
              onChange={(e) => setForm({ ...form, examinationId: e.target.value })}
              options={exams.map((ex) => ({ value: ex.id, label: ex.name }))}
            />
            <Input
              label="Examination Year"
              type="number"
              required
              value={form.examinationYear}
              onChange={(e) => setForm({ ...form, examinationYear: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Select College (Optional)"
              value={form.collegeId}
              onChange={(e) => {
                const col = colleges.find((c) => c.id === e.target.value);
                setForm({
                  ...form,
                  collegeId: e.target.value,
                  collegeName: col?.name || form.collegeName,
                  collegeLocation: col?.location || form.collegeLocation,
                  state: col?.state || form.state,
                });
              }}
              options={colleges.map((c) => ({ value: c.id, label: c.name }))}
            />
            <Input
              label="College Name"
              required
              value={form.collegeName}
              onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Course / Branch"
              required
              value={form.courseName}
              onChange={(e) => setForm({ ...form, courseName: e.target.value })}
            />
            <Input
              label="College Location"
              value={form.collegeLocation}
              onChange={(e) => setForm({ ...form, collegeLocation: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Input
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <Input
              label="Quota"
              value={form.quota}
              onChange={(e) => setForm({ ...form, quota: e.target.value })}
            />
            <Input
              label="Opening Rank"
              type="number"
              value={form.openingRank}
              onChange={(e) => setForm({ ...form, openingRank: e.target.value })}
            />
            <Input
              label="Closing Rank"
              type="number"
              required
              value={form.closingRank}
              onChange={(e) => setForm({ ...form, closingRank: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Record
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={importOpen} onClose={() => setImportOpen(false)} title="Bulk Import Cutoff JSON" size="lg">
        <form onSubmit={handleBulkImport} className="space-y-4">
          <Select
            label="Default Examination"
            value={form.examinationId}
            onChange={(e) => setForm({ ...form, examinationId: e.target.value })}
            options={exams.map((ex) => ({ value: ex.id, label: ex.name }))}
          />
          <Textarea
            label="JSON Array of Cutoff Objects"
            rows={8}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            helperText='Example: [{"collegeName":"NIT Patna","courseName":"CSE","category":"General","examinationYear":2025,"openingRank":9000,"closingRank":14500}]'
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Import Records
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Cutoff Record"
        description={`Delete cutoff for ${deleteTarget?.collegeName}?`}
        onConfirm={async () => {
          await deleteItem(deleteTarget.id);
          toast.success("Deleted.");
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
