"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import { contactInquirySchema } from "@/lib/validations/schemas";
import { submitContactInquiry } from "@/services/publicService";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Textarea from "@/components/common/Textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactInquirySchema),
  });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await submitContactInquiry(values);
      toast.success("Your message has been sent!");
      setSubmitted(true);
      reset();
    } catch (err) {
      toast.error(err.message || "Unable to submit inquiry. Check Firebase configuration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-12 md:py-16">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight">Contact Us</h1>
            <p className="text-[var(--text-secondary)]">
              Have questions about courses, internships, certificates, or institutional partnerships?
              Send an inquiry directly to our team.
            </p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Email Support</p>
                  <p className="text-[var(--text-secondary)]">Info@ezyknotcareers.com</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Phone</p>
                  <p className="text-[var(--text-secondary)]">Configurable via Admin Settings</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Office</p>
                  <p className="text-[var(--text-secondary)]">Managed from Admin Panel</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="shadow-[var(--shadow-md)]">
            <CardHeader>
              <CardTitle>Send an Inquiry</CardTitle>
              <CardDescription>
                Submissions are stored in Cloud Firestore and reviewed in the Admin Panel.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="rounded-[var(--radius-lg)] border border-emerald-200 bg-emerald-50 p-6 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Inquiry Received</span>
                  </div>
                  <p className="text-sm text-emerald-900">
                    Thank you for contacting Ezyknot. Our team will respond shortly.
                  </p>
                  <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Full Name"
                      required
                      error={errors.name?.message}
                      {...register("name")}
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      required
                      error={errors.email?.message}
                      {...register("email")}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Phone Number (Optional)"
                      type="tel"
                      error={errors.phone?.message}
                      {...register("phone")}
                    />
                    <Input
                      label="Subject"
                      required
                      error={errors.subject?.message}
                      {...register("subject")}
                    />
                  </div>
                  <Textarea
                    label="Message"
                    rows={4}
                    required
                    error={errors.message?.message}
                    {...register("message")}
                  />
                  <Button
                    type="submit"
                    size="lg"
                    loading={submitting}
                    rightIcon={<Send className="h-4 w-4" />}
                  >
                    Submit Inquiry
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
