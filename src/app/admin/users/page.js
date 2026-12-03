"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Search, UserCog } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { getAuthBearerToken } from "@/lib/firebase/auth";
import { USER_ROLES } from "@/constants/enums";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Badge from "@/components/common/Badge";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

export default function AdminUsersPage() {
  const { filteredItems, loading, search, setSearch, refresh } = useAdminCollection("users", {
    searchFields: ["fullName", "email", "phoneNumber", "role"],
  });
  const [updatingUid, setUpdatingUid] = useState("");

  const handleRoleChange = async (targetUid, role) => {
    setUpdatingUid(targetUid);
    try {
      const token = await getAuthBearerToken();
      const res = await fetch("/api/admin/users/role", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetUid, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to assign role.");
      toast.success("Role updated in Firestore & Firebase Custom Claims.");
      await refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingUid("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Admin Users & Permissions</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Super Admins can assign Super Admin, Admin, Content Manager, or Internship Manager roles.
        </p>
      </div>

      <Input
        placeholder="Search users by name, email, or role..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search className="h-4 w-4" />}
      />

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading users...</p>
      ) : filteredItems.length === 0 ? (
        <EmptyState icon={UserCog} title="No users found" />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-default)] bg-[var(--surface-muted)]/60 text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Current Role</th>
                <th className="px-4 py-3 text-right">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)]">
              {filteredItems.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{u.fullName || "Unnamed User"}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {u.email || u.phoneNumber || u.id}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">
                      {String(u.role || "student").replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Select
                      value={u.role || USER_ROLES.STUDENT}
                      disabled={updatingUid === u.id}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      options={Object.values(USER_ROLES).map((r) => ({
                        value: r,
                        label: r.replace(/_/g, " "),
                      }))}
                      placeholder=""
                      wrapperClassName="inline-block w-48 text-left"
                    />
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
