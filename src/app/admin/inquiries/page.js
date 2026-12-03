"use client";

import toast from "react-hot-toast";
import { Mail, Trash2 } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { formatDisplayDate } from "@/lib/utils/format";
import Select from "@/components/common/Select";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import { Card } from "@/components/common/Card";

export default function AdminInquiriesPage() {
  const { items, loading, updateItem, deleteItem } = useAdminCollection("contactInquiries", {
    searchFields: ["name", "email", "subject"],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Contact Inquiries</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Messages submitted through the public Contact Us page.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading inquiries...</p>
      ) : items.length === 0 ? (
        <EmptyState icon={Mail} title="No contact inquiries yet" />
      ) : (
        <div className="space-y-3">
          {items.map((inq) => (
            <Card key={inq.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-bold text-base">{inq.subject}</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  From {inq.name} ({inq.email}) {inq.phone ? `• ${inq.phone}` : ""} •{" "}
                  {formatDisplayDate(inq.createdAt)}
                </p>
                <p className="text-sm text-[var(--text-secondary)] pt-1">{inq.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Select
                  value={inq.status || "New"}
                  onChange={async (e) => {
                    await updateItem(inq.id, { status: e.target.value });
                    toast.success("Status updated.");
                  }}
                  options={["New", "In Progress", "Resolved"]}
                  placeholder=""
                  wrapperClassName="w-36"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[var(--status-danger)]"
                  onClick={async () => {
                    await deleteItem(inq.id);
                    toast.success("Deleted.");
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
