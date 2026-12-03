"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { User, Phone, Mail, Lock, KeyRound, RefreshCw, CheckCircle2 } from "lucide-react";
import { registerSchema } from "@/lib/validations/schemas";
import { signInWithServerCustomToken } from "@/lib/firebase/auth";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";

export default function RegisterPage() {
  const router = useRouter();
  const { user, refreshProfile } = useAuth();

  const [step, setStep] = useState("details"); // "details" | "otp"
  const [pendingValues, setPendingValues] = useState(null);
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptedTerms: false,
    },
  });

  useEffect(() => {
    if (user) {
      router.replace("/student/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSendRegistrationOtp = async (values) => {
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: values.phoneNumber }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP.");

      setPendingValues({ ...values, normalizedPhone: data.phoneNumber });
      setStep("otp");
      setCountdown(60);
      toast.success("OTP sent to your mobile number.");
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    if (!pendingValues) return;
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: pendingValues.normalizedPhone || pendingValues.phoneNumber,
          otp,
          mode: "register",
          fullName: pendingValues.fullName,
          email: pendingValues.email,
          password: pendingValues.password || "",
          acceptedTerms: pendingValues.acceptedTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OTP verification failed.");

      await signInWithServerCustomToken(data.customToken);
      await refreshProfile();
      toast.success("Account created and mobile verified!");
      router.push("/student/dashboard");
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || !pendingValues) return;
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/otp/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber: pendingValues.normalizedPhone || pendingValues.phoneNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to resend OTP.");
      setCountdown(60);
      toast.success("OTP resent.");
    } catch (err) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="shadow-[var(--shadow-md)]">
      <CardHeader>
        <CardTitle className="text-2xl">Student Registration</CardTitle>
        <CardDescription>
          Register with mobile OTP verification via MSG91 to unlock courses, internships & certificates.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {errorMsg && (
          <div className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        {step === "details" ? (
          <form onSubmit={handleSubmit(handleSendRegistrationOtp)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Enter your full name"
              required
              leftIcon={<User className="h-4 w-4" />}
              error={errors.fullName?.message}
              {...register("fullName")}
            />

            <Input
              label="Mobile Number"
              type="tel"
              placeholder="10-digit mobile number"
              required
              leftIcon={<Phone className="h-4 w-4" />}
              error={errors.phoneNumber?.message}
              {...register("phoneNumber")}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              required
              leftIcon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register("email")}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Password (Optional)"
                type="password"
                placeholder="Min 6 chars"
                leftIcon={<Lock className="h-4 w-4" />}
                error={errors.password?.message}
                {...register("password")}
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Re-enter"
                leftIcon={<Lock className="h-4 w-4" />}
                error={errors.confirmPassword?.message}
                {...register("confirmPassword")}
              />
            </div>

            <div className="space-y-1">
              <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--brand-primary)]"
                  {...register("acceptedTerms")}
                />
                <span>
                  I accept the Ezyknot Terms and Conditions and Privacy Policy.
                </span>
              </label>
              {errors.acceptedTerms && (
                <p className="text-xs font-medium text-[var(--status-danger)]">
                  {errors.acceptedTerms.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" size="lg" loading={submitting}>
              Send Verification OTP
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyAndRegister} className="space-y-4">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-muted)]/60 p-3.5 text-xs text-[var(--text-secondary)] flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-success)]" />
              <span>
                Enter the 6-digit OTP sent to{" "}
                <strong className="text-[var(--text-primary)]">
                  {pendingValues?.normalizedPhone || pendingValues?.phoneNumber}
                </strong>
              </span>
            </div>

            <Input
              label="Enter OTP"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
              leftIcon={<KeyRound className="h-4 w-4" />}
            />

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep("details");
                  setOtp("");
                }}
                className="font-medium text-[var(--text-secondary)] hover:underline cursor-pointer"
              >
                Edit registration details
              </button>
              <button
                type="button"
                disabled={countdown > 0 || submitting}
                onClick={handleResend}
                className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
              </button>
            </div>

            <Button type="submit" className="w-full" size="lg" loading={submitting}>
              Verify OTP & Create Account
            </Button>
          </form>
        )}

        <p className="border-t border-[var(--border-default)] pt-4 text-center text-sm text-[var(--text-secondary)]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[var(--text-primary)] hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
