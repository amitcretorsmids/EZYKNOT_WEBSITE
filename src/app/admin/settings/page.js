"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Palette, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";
import { THEME_TOKENS } from "@/config/theme";

function StatusRow({ label, ok }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-[var(--border-default)] last:border-b-0 text-sm">
      <span className="text-[var(--text-secondary)]">{label}</span>
      {ok ? (
        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> Configured
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
          <XCircle className="h-4 w-4" /> Pending Env Vars
        </span>
      )}
    </div>
  );
}

export default function AdminSettingsPage() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Platform Settings</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Inspect backend service connectivity and centralized theme configuration.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-4 w-4" />
            <span>Infrastructure Connectivity</span>
          </CardTitle>
          <CardDescription>
            Firebase Database, Cloudflare R2 Storage, and MSG91 OTP configuration status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StatusRow label="Firebase Client SDK" ok={Boolean(health?.services?.firebaseClient)} />
          <StatusRow label="Firebase Admin SDK (Firestore)" ok={Boolean(health?.services?.firebaseAdmin)} />
          <StatusRow label="Cloudflare R2 Storage" ok={Boolean(health?.services?.cloudflareR2)} />
          <StatusRow label="MSG91 OTP Authentication" ok={Boolean(health?.services?.msg91)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="h-4 w-4" />
            <span>Branding & Certificate Template</span>
          </CardTitle>
          <CardDescription>
            Centralized tokens live in `src/app/globals.css` and `src/config/theme.js`.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-[var(--text-secondary)]">
          <p>
            Active Brand Name: <strong>{THEME_TOKENS.brand.name}</strong>
          </p>
          <p>
            Once final brand colors, official Ezyknot logo, and official certificate template PDF/image
            are delivered, update the `:root` CSS tokens and certificate generator layout in{" "}
            <code className="font-mono text-xs">/api/certificates/generate</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
