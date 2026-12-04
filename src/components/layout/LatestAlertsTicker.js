"use client";

import Link from "next/link";
import { Bell } from "lucide-react";

const DEFAULT_ALERTS = [
  {
    id: "jee-2027",
    text: "JEE Main 2027 Session 1: Registration & Exam Dates Notification — Check Eligibility & Cutoffs",
    href: "/rank-predictor",
  },
  {
    id: "neet-2027",
    text: "NEET UG 2027 Notification Expected Soon — Estimate Your Medical College Rank",
    href: "/rank-predictor",
  },
  {
    id: "internship-cohort",
    text: "Summer Internship & Industrial Training 2027 Applications Open — Apply Now",
    href: "/internship",
  },
  {
    id: "qr-certificate",
    text: "Instant QR Certificate Verification available for all Ezyknot programs",
    href: "/verify-certificate",
  },
  {
    id: "new-courses",
    text: "New Industry-Ready Courses added with hands-on projects & mentorship",
    href: "/courses",
  },
];

export default function LatestAlertsTicker({ alerts = DEFAULT_ALERTS }) {
  const items = alerts?.length ? alerts : DEFAULT_ALERTS;
  // Duplicate items for seamless infinite marquee loop
  const trackItems = [...items, ...items];

  return (
    <div className="w-full bg-[#183578] text-white border-b border-white/10">
      <div className="flex items-stretch h-10 overflow-hidden">
        {/* Flush Marigold Label */}
        <div className="shrink-0 bg-[#f4a100] text-[#102860] px-3.5 sm:px-5 flex items-center gap-2 font-bold text-xs tracking-wider uppercase z-10">
          <Bell className="h-3.5 w-3.5 fill-current shrink-0" />
          <span className="whitespace-nowrap">Latest Alerts</span>
        </div>

        {/* Scrolling Marquee */}
        <div className="relative flex-1 min-w-0 overflow-hidden flex items-center fade-x">
          <div className="animate-marquee-x flex w-max shrink-0 items-center gap-6 whitespace-nowrap pr-6">
            {trackItems.map((item, idx) => (
              <div key={`${item.id || idx}-${idx}`} className="flex items-center gap-6">
                <Link
                  href={item.href || "/courses"}
                  className="text-xs sm:text-sm font-medium text-white/90 hover:text-[#f4a100] transition-colors"
                >
                  {item.text}
                </Link>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#f4a100] shrink-0"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
