"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { KeyRound, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { resetPassword } from "@/lib/firebase/auth";
import Button from "@/components/common/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";

export default function StudentSettingsPage() {
  const { user, userProfile } = useAuth();
  const [sending, setSending] = useState(false);

  const handlePasswordReset = async () => {
    const email = userProfile?.email || user?.email;
    if (!email) {
      toast.error("Please add an email address in your Profile first.");
      return;
    }
    setSending(true);
    try {
      await resetPassword(email);
      toast.success(`Password reset email sent to ${email}.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Account Settings</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage authentication security and session details.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-4 w-4" />
            <span>Authentication Summary</span>
          </CardTitle>
          <CardDescription>Your verified credentials and account status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-[var(--border-default)]">
            <span className="text-[var(--text-muted)]">Mobile Number (OTP)</span>
            <span className="font-semibold">
              {userProfile?.phoneNumber || user?.phoneNumber || "Not linked"}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-[var(--border-default)]">
            <span className="text-[var(--text-muted)]">Email Address</span>
            <span className="font-semibold">{userProfile?.email || user?.email || "—"}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-[var(--text-muted)]">Account Status</span>
            <span className="font-semibold capitalize">
              {userProfile?.accountStatus || "active"}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="h-4 w-4" />
            <span>Email Password Management</span>
          </CardTitle>
          <CardDescription>
            Receive a password reset link at your registered email address.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={handlePasswordReset} loading={sending}>
            Send Password Reset Link
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
