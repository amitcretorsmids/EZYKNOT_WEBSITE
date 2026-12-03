/**
 * Site-wide structural configuration and default navigation fallback.
 * Dynamic website/homepage content and footer links are loaded from Firestore
 * and managed through the Admin Panel; these entries act solely as structural
 * navigation fallbacks when Firestore is not yet configured.
 */

export const SITE_CONFIG = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Ezyknot",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  description:
    "Ezyknot is a comprehensive educational platform offering industry-relevant courses, internship opportunities, academic resources, verified certificates, and rank prediction.",
  defaultNavLinks: [
    { label: "Home", href: "/", order: 1 },
    { label: "Courses", href: "/courses", order: 2 },
    { label: "Categories", href: "/categories", order: 3 },
    { label: "Internship", href: "/internship", order: 4 },
    { label: "Rank Predictor", href: "/rank-predictor", order: 5 },
    { label: "Certificate Verification", href: "/verify-certificate", order: 6 },
    { label: "About Us", href: "/about", order: 7 },
    { label: "Contact Us", href: "/contact", order: 8 },
  ],
  studentNavLinks: [
    { label: "Overview", href: "/student/dashboard", icon: "LayoutDashboard" },
    { label: "My Courses", href: "/student/courses", icon: "BookOpen" },
    { label: "Internship Applications", href: "/student/internships", icon: "Briefcase" },
    { label: "Certificates", href: "/student/certificates", icon: "Award" },
    { label: "Academic Section", href: "/student/academics", icon: "GraduationCap" },
    { label: "Rank Predictor", href: "/student/rank-predictor", icon: "TrendingUp" },
    { label: "Profile", href: "/student/profile", icon: "User" },
    { label: "Settings", href: "/student/settings", icon: "Settings" },
  ],
  adminNavLinks: [
    { label: "Dashboard", href: "/admin/dashboard", icon: "LayoutDashboard", permission: "dashboard:view" },
    { label: "Website Management", href: "/admin/website", icon: "Globe", permission: "website:manage" },
    { label: "Homepage Management", href: "/admin/homepage", icon: "Home", permission: "website:manage" },
    { label: "Courses", href: "/admin/courses", icon: "BookOpen", permission: "courses:manage" },
    { label: "Categories", href: "/admin/categories", icon: "FolderTree", permission: "categories:manage" },
    { label: "Students", href: "/admin/students", icon: "Users", permission: "students:view" },
    { label: "Internships", href: "/admin/internships", icon: "Briefcase", permission: "internships:manage" },
    { label: "Internship Applications", href: "/admin/applications", icon: "ClipboardList", permission: "applications:manage" },
    { label: "Academic Management", href: "/admin/academics", icon: "GraduationCap", permission: "academics:manage" },
    { label: "Certificates", href: "/admin/certificates", icon: "Award", permission: "certificates:manage" },
    { label: "Certificate Verification", href: "/admin/certificate-verification", icon: "ShieldCheck", permission: "certificates:manage" },
    { label: "Rank Predictor", href: "/admin/rank-predictor", icon: "TrendingUp", permission: "predictor:manage" },
    { label: "College Management", href: "/admin/colleges", icon: "Building2", permission: "predictor:manage" },
    { label: "Examination Management", href: "/admin/examinations", icon: "FileSpreadsheet", permission: "predictor:manage" },
    { label: "Notifications", href: "/admin/notifications", icon: "Bell", permission: "notifications:manage" },
    { label: "Contact Inquiries", href: "/admin/inquiries", icon: "Mail", permission: "inquiries:manage" },
    { label: "Admin Users", href: "/admin/users", icon: "UserCog", permission: "admins:manage" },
    { label: "Settings", href: "/admin/settings", icon: "Settings", permission: "settings:manage" },
  ],
};

export default SITE_CONFIG;
