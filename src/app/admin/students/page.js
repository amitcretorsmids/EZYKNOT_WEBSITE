"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Search, Users } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { getAuthBearerToken } from "@/lib/firebase/auth";
import { ACCOUNT_STATUS, USER_ROLES } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import Input from "@/components/common/Input";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

export default function AdminStudentsPage() {
  const { items, loading, search, setSearch, refresh } = useAdminCollection("users", {
    searchFields: ["fullName", "email", "phoneNumber"],
  });
  const [updatingId, setUpdatingId] = useState("");

  const students = items.filter((u) => !u.role || u.role === USER_ROLES.STUDENT);
  const q = search.trim().toLowerCase();
  const filtered = q
    ? students.filter((s) =>
        `${s.fullName || ""} ${s.email || ""} ${s.phoneNumber || ""}`
          .toLowerCase()
          .includes(q)
      )
    : students;

  const toggleStatus = async (student) => {
    const nextStatus =
      student.accountStatus === ACCOUNT_STATUS.SUSPENDED
        ? ACCOUNT_STATUS.ACTIVE
        : ACCOUNT_STATUS.SUSPENDED;
    setUpdatingId(student.id);
    try {
      const token = await getAuthBearerToken();
      const res = await fetch("/api/admin/users/role", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetUid: student.id, accountStatus: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status.");
      toast.success(`Student marked ${nextStatus}.`);
      await refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Student Management</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          View registered students and manage account statuses.
        </p>
      </div>

      <Input
        placeholder="Search students by name, email, or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading students...</p>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No students found" description="Registered students will appear here." />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {filtered.map((stu) => (
                <tr key={stu.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{stu.fullName}</p>
                    <p className="text-xs text-[var(--text-muted)]">{stu.email || "—"}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{stu.phoneNumber || "—"}</td>
                  <td className="px-4 py-3 text-xs">{formatDisplayDate(stu.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        stu.accountStatus === ACCOUNT_STATUS.SUSPENDED ? "danger" : "success"
                      }
                    >
                      {stu.accountStatus || "active"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={updatingId === stu.id}
                      onClick={() => toggleStatus(stu)}
                    >
                      {stu.accountStatus === ACCOUNT_STATUS.SUSPENDED ? "Activate" : "Suspend"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
