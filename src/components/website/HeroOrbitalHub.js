"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

const ORBIT_NODES = [
  {
    label: "Search Engine Optimization",
    href: "/courses",
    summaryTitle: "ORGANIC SEARCH MASTERY",
    highlights: [
      "Keyword Research & On-Page SEO",
      "Technical Audits & Link Building",
      "Google Search Console Analytics",
    ],
  },
  {
    label: "WordPress Development",
    href: "/courses",
    summaryTitle: "NO-CODE WEB BUILDING",
    highlights: [
      "Custom Themes & Elementor UI",
      "WooCommerce & Speed Optimization",
      "Domain, Hosting & Live Deployment",
    ],
  },
  {
    label: "Colleges & Cutoffs",
    href: "/colleges",
    summaryTitle: "IIT, NIT, IIIT & GFTI GUIDE",
    highlights: [
      "NIRF Rankings, Fees & Packages",
      "State, Branch & Type Filters",
      "Direct Historical Cutoff Links",
    ],
  },
  {
    label: "QR Certificates",
    href: "/verify-certificate",
    summaryTitle: "INSTANT CREDENTIAL CHECK",
    highlights: [
      "Tamper-Proof Unique Certificate ID",
      "One-Scan QR Code Verification",
      "Employer-Trusted Academic Record",
    ],
  },
  {
    label: "Internships",
    href: "/internship",
    summaryTitle: "REAL INDUSTRY EXPERIENCE",
    highlights: [
      "Verified Remote & Hybrid Tracks",
      "Hands-On Project Mentorship",
      "Internship Completion Certificate",
    ],
  },
  {
    label: "AI Automation",
    href: "/categories",
    summaryTitle: "NEXT-GEN WORKFLOWS",
    highlights: [
      "Prompt Engineering & AI Agents",
      "No-Code Task & Lead Automation",
      "Productivity Tools for Careers",
    ],
  },
  {
    label: "Rank Predictor",
    href: "/rank-predictor",
    summaryTitle: "HISTORICAL CUTOFF ENGINE",
    highlights: [
      "JEE & Exam Rank Evaluation",
      "Category, Quota & State Filters",
      "High / Moderate / Low Chances",
    ],
  },
  {
    label: "Industry Courses",
    href: "/courses",
    summaryTitle: "CAREER-READY PROGRAMS",
    highlights: [
      "Structured Modules & Assignments",
      "Mentor-Led Doubt Resolution",
      "Verified Completion Certificates",
    ],
  },
  {
    label: "Content Writing",
    href: "/courses",
    summaryTitle: "HIGH-CONVERTING COPY",
    highlights: [
      "SEO Blogs & Long-Form Articles",
      "Ad Copy, Scripts & Storytelling",
      "Editorial Workflow & AI Tools",
    ],
  },
  {
    label: "Graphic Design",
    href: "/courses",
    summaryTitle: "VISUAL & BRAND DESIGN",
    highlights: [
      "Figma, Canva & Brand Identity",
      "UI Layouts & Social Creatives",
      "Portfolio-Ready Design Projects",
    ],
  },
];

export default function HeroOrbitalHub({ categories = [] }) {
  const [activeNodeLabel, setActiveNodeLabel] = useState(null);
  const total = ORBIT_NODES.length;
  const nodes = ORBIT_NODES.map((node, idx) => {
    const angleDeg = idx * (360 / total) - 90;
    const angleRad = (angleDeg * Math.PI) / 180;
    const x = 50 + 39 * Math.cos(angleRad);
    const y = 50 + 40 * Math.sin(angleRad);
    const openBelow = Math.sin(angleRad) < 0;

    if (categories[idx]?.name) {
      return {
        ...node,
        x,
        y,
        openBelow,
        label: categories[idx].name,
        href: `/categories/${categories[idx].slug || categories[idx].id}`,
        summaryTitle: categories[idx].name.toUpperCase(),
        highlights: categories[idx].description
          ? [categories[idx].description, "Industry-Aligned Curriculum", "Verified Certification"]
          : node.highlights,
      };
    }
    return { ...node, x, y, openBelow };
  });

  const activeNode = nodes.find((n) => n.label === activeNodeLabel) || null;

  return (
    <div className="relative w-full">
      {/* Responsive Circular Orbital Hub (Mobile + Tablet + Desktop) */}
      <div
        className="relative mx-auto h-[330px] max-w-[360px] sm:max-w-none sm:h-[470px] lg:h-[510px] w-full select-none"
        onClick={() => {
          if (activeNodeLabel) setActiveNodeLabel(null);
        }}
      >
        {/* Ambient radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(16,40,96,0.35)_0%,transparent_70%)]"
        />

        {/* Concentric Orbit Rings & Radial Spokes */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Outer dashed orbit ring */}
          <ellipse
            cx="50"
            cy="50"
            rx="39"
            ry="40"
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="0.25"
            strokeDasharray="1.2 1.2"
          />
          {/* Inner subtle ring */}
          <ellipse
            cx="50"
            cy="50"
            rx="25"
            ry="25.5"
            fill="none"
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="0.2"
          />
          {/* Radial spoke lines */}
          {nodes.map((n) => (
            <line
              key={n.label}
              x1="50"
              y1="50"
              x2={n.x}
              y2={n.y}
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="0.22"
            />
          ))}
        </svg>

        {/* Center Rotating Emblem */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-10">
          <div className="relative h-28 w-28 sm:h-52 sm:w-52 flex items-center justify-center">
            <svg
              viewBox="0 0 200 200"
              className="h-full w-full animate-[spin_28s_linear_infinite]"
            >
              <defs>
                <path
                  id="ezyknotOrbitPath"
                  d="M 100, 100 m -74, 0 a 74,74 0 1,1 148,0 a 74,74 0 1,1 -148,0"
                />
              </defs>
              <text
                fill="rgba(255,255,255,0.82)"
                fontSize="11.5"
                fontWeight="600"
                letterSpacing="3.2"
              >
                <textPath href="#ezyknotOrbitPath" startOffset="0%">
                  EZYKNOT CAREERS • SKILL TO OPPORTUNITY •
                </textPath>
              </text>
            </svg>

            {/* Inner glowing ring + EzyKnot logo */}
            <div className="absolute inset-4 sm:inset-7 rounded-full border border-white/25 bg-white/95 p-1.5 sm:p-2.5 shadow-[0_0_35px_rgba(24,53,120,0.45)] flex items-center justify-center">
              <img
                src="/logos/ezyknot-logo.png"
                alt="EzyKnot Careers"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* Circularly Positioned Skill / Feature Pills with Hover Popover */}
        {nodes.map((node) => {
          const isMobileActive = activeNodeLabel === node.label;
          return (
            <div
              key={node.label}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 hover:z-40"
              onMouseEnter={() => {
                if (typeof window !== "undefined" && window.innerWidth < 640) {
                  setActiveNodeLabel(node.label);
                }
              }}
              onMouseLeave={() => {
                if (typeof window !== "undefined" && window.innerWidth < 640) {
                  setActiveNodeLabel(null);
                }
              }}
              onTouchStart={() => setActiveNodeLabel(node.label)}
              onClick={(e) => e.stopPropagation()}
            >
              <Link
                href={node.href}
                onClick={(e) => {
                  if (typeof window !== "undefined" && window.innerWidth < 640) {
                    e.preventDefault();
                    setActiveNodeLabel((prev) => (prev === node.label ? null : node.label));
                  }
                }}
                className={`block rounded-lg sm:rounded-xl border px-2 py-1 sm:px-4 sm:py-2 text-[9px] sm:text-xs lg:text-sm font-semibold transition-all duration-200 whitespace-nowrap shadow-md ${
                  isMobileActive
                    ? "border-[#f4a100] bg-[#102860] text-[#f4a100]"
                    : "border-white/15 bg-[#102860] text-white group-hover:border-[#f4a100]/70 group-hover:text-[#f4a100] group-hover:-translate-y-0.5"
                }`}
              >
                {node.label}
              </Link>

              {/* Desktop Hover Detail Card */}
              <div
                className={`hidden sm:block pointer-events-none opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 absolute left-1/2 -translate-x-1/2 w-64 rounded-xl border border-[#e6dfd3] border-t-2 border-t-[#f4a100] bg-[#faf8f4] p-4 shadow-[0_20px_45px_-10px_rgba(0,0,0,0.45)] ${
                  node.openBelow ? "top-full mt-3" : "bottom-full mb-3"
                }`}
              >
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#102860] border-b border-[#e6dfd3] pb-2 mb-2.5">
                  {node.summaryTitle}
                </p>
                <ul className="space-y-1.5">
                  {node.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs font-medium text-[#334155] leading-snug"
                    >
                      <span className="font-bold text-[#f4a100] shrink-0">{`//`}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}

        {/* Mobile Tap-to-Preview Detail Card */}
        {activeNode && (
          <div
            onMouseEnter={() => setActiveNodeLabel(activeNode.label)}
            onMouseLeave={() => setActiveNodeLabel(null)}
            onClick={(e) => e.stopPropagation()}
            className="sm:hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[86%] max-w-[290px] rounded-2xl border border-[#e6dfd3] border-t-2 border-t-[#f4a100] bg-[#faf8f4] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-start justify-between gap-2 border-b border-[#e6dfd3] pb-2 mb-2.5">
              <div>
                <p className="text-[10px] font-bold text-[#f4a100] uppercase tracking-wider">
                  {activeNode.label}
                </p>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#102860]">
                  {activeNode.summaryTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNodeLabel(null)}
                aria-label="Close preview"
                className="rounded-full p-1 text-[#64748b] hover:bg-[#e6dfd3]/60 hover:text-[#102860]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="space-y-1.5 mb-3">
              {activeNode.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs font-medium text-[#334155] leading-snug"
                >
                  <span className="font-bold text-[#f4a100] shrink-0">{`//`}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href={activeNode.href}
              onClick={() => setActiveNodeLabel(null)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#102860] px-4 py-2 text-xs font-bold text-white hover:bg-[#183578] transition-colors"
            >
              <span>Open {activeNode.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
