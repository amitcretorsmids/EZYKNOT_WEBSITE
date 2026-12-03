"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Bell, Plus, Trash2 } from "lucide-react";
import { useAdminCollection } from "@/hooks/useAdminCollection";
import { PUBLISH_STATUS } from "@/constants/enums";
import { formatDisplayDate } from "@/lib/utils/format";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Select from "@/components/common/Select";
import Textarea from "@/components/common/Textarea";
import Badge from "@/components/common/Badge";
import EmptyState from "@/components/common/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/common/Card";

export default function AdminNotificationsPage() {
  const { items, loading, createItem, deleteItem } = useAdminCollection("notifications");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("students");
  const [saving, setSaving] = useState(false);

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return toast.error("Title and message are required.");
    setSaving(true);
    try {
      await createItem({
        title: title.trim(),
        message: message.trim(),
        audience,
        status: PUBLISH_STATUS.PUBLISHED,
      });
      setTitle("");
      setMessage("");
      toast.success("Announcement published.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Notifications & Announcements</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Publish platform-wide announcements visible inside the Student Dashboard.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Publish Announcement</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePublish} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="Announcement Title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <Select
                label="Audience"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                options={[
                  { value: "students", label: "All Students" },
                  { value: "all", label: "Public & Students" },
                ]}
                placeholder=""
              />
            </div>
            <Textarea
              label="Message"
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <Button type="submit" loading={saving} leftIcon={<Plus className="h-4 w-4" />}>
              Publish Notification
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-[var(--text-muted)]">Loading notifications...</p>
      ) : items.length === 0 ? (
        <EmptyState icon={Bell} title="No notifications published yet" />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card key={n.id} className="p-4 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm">{n.title}</h3>
                  <Badge variant="outline">{n.audience}</Badge>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">{n.message}</p>
                <p className="text-xs text-[var(--text-muted)]">{formatDisplayDate(n.createdAt)}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="text-[var(--status-danger)]"
                onClick={() => deleteItem(n.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
