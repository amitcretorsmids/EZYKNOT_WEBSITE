"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Save } from "lucide-react";
import { getDocumentById, createDocument, updateDocument } from "@/lib/firebase/firestore";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Textarea from "@/components/common/Textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";

export default function AdminWebsitePage() {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    aboutTitle: "About Ezyknot",
    aboutMission: "",
    footerEmail: "support@ezyknot.com",
    footerPhone: "",
    footerAddress: "",
    footerDescription: "",
  });

  useEffect(() => {
    getDocumentById("websiteSettings", "general")
      .then((doc) => {
        if (!doc) return;
        setForm({
          aboutTitle: doc.about?.title || "About Ezyknot",
          aboutMission: doc.about?.mission || "",
          footerEmail: doc.footer?.email || "support@ezyknot.com",
          footerPhone: doc.footer?.phone || "",
          footerAddress: doc.footer?.address || "",
          footerDescription: doc.footer?.description || "",
        });
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        about: {
          title: form.aboutTitle,
          mission: form.aboutMission,
        },
        footer: {
          email: form.footerEmail,
          phone: form.footerPhone,
          address: form.footerAddress,
          description: form.footerDescription,
        },
      };
      const existing = await getDocumentById("websiteSettings", "general");
      if (existing) {
        await updateDocument("websiteSettings", "general", payload);
      } else {
        await createDocument("websiteSettings", payload, "general");
      }
      toast.success("Website settings saved.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Website Management</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage About Us content and global Footer contact information dynamically.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>About & Footer Settings</CardTitle>
          <CardDescription>Stored in Firestore `websiteSettings/general`</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="About Us Title"
              value={form.aboutTitle}
              onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
            />
            <Textarea
              label="About Us Mission Statement"
              rows={3}
              value={form.aboutMission}
              onChange={(e) => setForm({ ...form, aboutMission: e.target.value })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Support Email"
                value={form.footerEmail}
                onChange={(e) => setForm({ ...form, footerEmail: e.target.value })}
              />
              <Input
                label="Support Phone"
                value={form.footerPhone}
                onChange={(e) => setForm({ ...form, footerPhone: e.target.value })}
              />
            </div>
            <Input
              label="Office Address"
              value={form.footerAddress}
              onChange={(e) => setForm({ ...form, footerAddress: e.target.value })}
            />
            <Textarea
              label="Footer Description"
              rows={2}
              value={form.footerDescription}
              onChange={(e) => setForm({ ...form, footerDescription: e.target.value })}
            />
            <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
              Save Website Settings
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
