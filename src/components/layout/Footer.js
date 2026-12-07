import Link from "next/link";
import { THEME_TOKENS } from "@/config/theme";
import { Mail, Phone, MapPin, ShieldCheck } from "lucide-react";

export default function Footer({ footerConfig = null }) {
  const email = footerConfig?.email || "support@ezyknot.com";
  const phone = footerConfig?.phone || "Configure via Admin Panel";
  const address = footerConfig?.address || "Manage organization address from Admin Panel";
  const description =
    footerConfig?.description ||
    "Ezyknot empowers learners with structured courses, verified certificates, internship pathways, academic resources, and data-backed rank prediction.";

  return (
    <footer className="bg-[#102860] text-white">
      <div className="container-page py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-white/95 px-3 py-1.5 shadow-xs"
            >
              <img
                src="/logos/ezyknot-logo.png"
                alt="EzyKnot Careers"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-white/75">{description}</p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f4a100]/40 bg-[#f4a100]/15 px-3 py-1 text-xs font-semibold text-[#ffd67a]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#f4a100]" />
              <span>QR &amp; ID Verified Certifications</span>
            </div>
          </div>

          {/* Learning Programs */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-cta)]">
              Explore Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/courses" className="hover:text-white transition-colors">
                  All Courses
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white transition-colors">
                  Course Categories
                </Link>
              </li>
              <li>
                <Link href="/internship" className="hover:text-white transition-colors">
                  Internships
                </Link>
              </li>
              <li>
                <Link href="/student/academics" className="hover:text-white transition-colors">
                  Academic Resources
                </Link>
              </li>
            </ul>
          </div>

          {/* Student Tools */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-cta)]">
              Student Utilities
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/rank-predictor" className="hover:text-white transition-colors">
                  Rank Predictor
                </Link>
              </li>
              <li>
                <Link href="/verify-certificate" className="hover:text-white transition-colors">
                  Verify Certificate
                </Link>
              </li>
              <li>
                <Link href="/student/dashboard" className="hover:text-white transition-colors">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Mobile OTP Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Organization & Support */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--brand-cta)]">
              Contact &amp; Company
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 mt-0.5 shrink-0 text-[var(--brand-cta)]" />
                <span>{email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 mt-0.5 shrink-0 text-[var(--brand-cta)]" />
                <span>{phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[var(--brand-cta)]" />
                <span>{address}</span>
              </li>
              <li className="pt-1 flex items-center gap-4">
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Oversized Brand Logo */}
        <div className="mt-14 mb-4 flex justify-center select-none overflow-hidden">
          <div className="inline-flex items-center rounded-2xl bg-white/95 px-6 py-3 shadow-sm">
            <img
              src="/logos/ezyknot-logo.png"
              alt="EzyKnot Careers"
              className="h-14 sm:h-16 md:h-20 w-auto object-contain"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row">
          <p>&copy; 2026 {THEME_TOKENS.brand.name}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-white transition-colors">
              Terms &amp; Policies
            </Link>
            <Link href="/verify-certificate" className="hover:text-white transition-colors">
              Certificate Authenticity
            </Link>
            <Link href="/admin/dashboard" className="hover:text-white transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
