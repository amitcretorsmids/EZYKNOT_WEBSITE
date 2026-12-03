import { z } from "zod";

export const phoneNumberSchema = z
  .string()
  .trim()
  .regex(/^(\+?\d{10,15})$/, "Enter a valid 10-digit mobile number or international number.");

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters."),
    phoneNumber: phoneNumberSchema,
    email: z.string().trim().email("Enter a valid email address."),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters.")
      .optional()
      .or(z.literal("")),
    confirmPassword: z.string().optional().or(z.literal("")),
    acceptedTerms: z.literal(true, {
      errorMap: () => ({ message: "Please accept the Terms and Conditions." }),
    }),
  })
  .refine(
    (data) => {
      if (data.password && data.password.length > 0) {
        return data.password === data.confirmPassword;
      }
      return true;
    },
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    }
  );

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Name is required."),
  email: z.string().trim().email("Valid email address is required."),
  phone: phoneNumberSchema.optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required."),
  message: z.string().trim().min(10, "Message must be at least 10 characters."),
});

export const internshipApplicationSchema = z.object({
  fullName: z.string().trim().min(2, "Student name is required."),
  email: z.string().trim().email("Valid email is required."),
  phoneNumber: phoneNumberSchema,
  collegeName: z.string().trim().min(2, "College/University name is required."),
  department: z.string().trim().min(2, "Course/Department is required."),
  currentYear: z.string().trim().min(1, "Current year/semester is required."),
  skills: z.string().trim().min(2, "List at least one skill."),
  additionalInfo: z.string().trim().optional().or(z.literal("")),
});

export const studentProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  email: z.string().trim().email("Valid email is required.").optional().or(z.literal("")),
  collegeName: z.string().trim().optional().or(z.literal("")),
  department: z.string().trim().optional().or(z.literal("")),
  currentYear: z.string().trim().optional().or(z.literal("")),
  university: z.string().trim().optional().or(z.literal("")),
  enrollmentNumber: z.string().trim().optional().or(z.literal("")),
  cgpa: z.string().trim().optional().or(z.literal("")),
  passingYear: z.string().trim().optional().or(z.literal("")),
  skills: z.string().trim().optional().or(z.literal("")),
});
