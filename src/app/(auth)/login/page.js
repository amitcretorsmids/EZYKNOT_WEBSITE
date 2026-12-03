"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Phone, Mail, Lock, KeyRound, ArrowRight, RefreshCw } from "lucide-react";
import {
  loginWithEmail,
  resetPassword,
  signInWithServerCustomToken,
} from "@/lib/firebase/auth";
import { useAuth } from "@/context/AuthContext";
import { isAdminRole } from "@/lib/permissions/roles";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";

export default function LoginPage() {
  const router = useRouter();
  const { user, userProfile, refreshProfile } = useAuth();

  const [method, setMethod] = useState("otp"); // "otp" | "email" | "forgot"
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (user && userProfile) {
      router.replace(isAdminRole(userProfile.role) ? "/admin/dashboard" : "/student/dashboard");
    }
  }, [user, userProfile, router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP.");
      setOtpSent(true);
      setCountdown(60);
      toast.success("OTP sent to your mobile number.");
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber, otp, mode: "login" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid or expired OTP.");

      await signInWithServerCustomToken(data.customToken);
      const profile = await refreshProfile();
      toast.success("Signed in successfully.");
      const targetRole = profile?.role || data.role;
      router.push(isAdminRole(targetRole) ? "/admin/dashboard" : "/student/dashboard");
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to resend OTP.");
      setCountdown(60);
      toast.success("OTP resent.");
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      const profile = await refreshProfile();
      toast.success("Signed in successfully.");
      router.push(isAdminRole(profile?.role) ? "/admin/dashboard" : "/student/dashboard");
    } catch (err) {
      setErrorMsg(err.message || "Invalid email or password.");
      toast.error("Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      await resetPassword(email);
      toast.success("Password reset link sent to your email.");
      setMethod("email");
    } catch (err) {
      setErrorMsg(err.message || "Could not send password reset email.");
      toast.error(err.message || "Could not send password reset email.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="shadow-[var(--shadow-md)]">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl">Sign in to Ezyknot</CardTitle>
        <CardDescription>
          Access your courses, internship applications, certificates, and academic tools.
        </CardDescription>

        {/* Auth Method Switcher */}
        <div className="grid grid-cols-2 gap-1.5 rounded-[var(--radius-md)] bg-[var(--surface-muted)] p-1 pt-1">
          <button
            type="button"
            onClick={() => {
              setMethod("otp");
              setErrorMsg("");
            }}
            className={`rounded-[var(--radius-sm)] py-2 text-xs font-semibold transition-colors cursor-pointer ${
              method === "otp"
                ? "bg-[var(--surface-card)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Mobile OTP (MSG91)
          </button>
          <button
            type="button"
            onClick={() => {
              setMethod("email");
              setErrorMsg("");
            }}
            className={`rounded-[var(--radius-sm)] py-2 text-xs font-semibold transition-colors cursor-pointer ${
              method !== "otp"
                ? "bg-[var(--surface-card)] text-[var(--text-primary)] shadow-xs"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Email & Password
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {errorMsg && (
          <div className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        {method === "otp" && (
          <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
            <Input
              label="Mobile Number"
              type="tel"
              placeholder="e.g. 9876543210 or +919876543210"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={otpSent}
              required
              leftIcon={<Phone className="h-4 w-4" />}
              helperText="Enter your registered 10-digit mobile number."
            />

            {otpSent && (
              <div className="space-y-2">
                <Input
                  label="Verification OTP"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  leftIcon={<KeyRound className="h-4 w-4" />}
                />
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                    }}
                    className="font-medium text-[var(--text-secondary)] hover:underline cursor-pointer"
                  >
                    Change mobile number
                  </button>
                  <button
                    type="button"
                    disabled={countdown > 0 || submitting}
                    onClick={handleResendOtp}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={submitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {otpSent ? "Verify & Sign In" : "Send OTP"}
            </Button>
          </form>
        )}

        {method === "email" && (
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              leftIcon={<Mail className="h-4 w-4" />}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              leftIcon={<Lock className="h-4 w-4" />}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setMethod("forgot")}
                className="text-xs font-medium text-[var(--text-secondary)] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <Button type="submit" className="w-full" size="lg" loading={submitting}>
              Sign In with Email
            </Button>
          </form>
        )}

        {method === "forgot" && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <Input
              label="Registered Email Address"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              leftIcon={<Mail className="h-4 w-4" />}
            />
            <Button type="submit" className="w-full" size="lg" loading={submitting}>
              Send Password Reset Link
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setMethod("email")}
            >
              Back to Email Login
            </Button>
          </form>
        )}

        <p className="border-t border-[var(--border-default)] pt-4 text-center text-sm text-[var(--text-secondary)]">
          New to Ezyknot?{" "}
          <Link href="/register" className="font-semibold text-[var(--text-primary)] hover:underline">
            Create Student Account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
