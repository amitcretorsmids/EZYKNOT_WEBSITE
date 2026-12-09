"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calendar,
  Home,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  Users,
} from "lucide-react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { getClientDb, isFirebaseClientConfigured } from "@/lib/firebase/client";
import { PUBLISH_STATUS } from "@/constants/enums";
import Pagination from "@/components/common/Pagination";

const FALLBACK_COLLEGES = [
  {
    id: "iit-madras",
    name: "Indian Institute of Technology Madras",
    shortName: "IIT Madras",
    type: "IIT",
    nirfRank: 1,
    rating: 4.8,
    city: "Chennai",
    state: "Tamil Nadu",
    estd: 1959,
    tags: ["IIT", "Central government", "Top IIT"],
    feesPerYear: "₹2,09,000",
    avgPackage: "₹21.5L",
    seats: 1134,
    closingRank: "159",
    closingBranch: "CSE, Open, AI",
    branches: ["Computer Science", "Electrical", "Mechanical", "Civil", "Aerospace"],
    img: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75",
  },
  {
    id: "iit-delhi",
    name: "Indian Institute of Technology Delhi",
    shortName: "IIT Delhi",
    type: "IIT",
    nirfRank: 2,
    rating: 4.8,
    city: "New Delhi",
    state: "Delhi",
    estd: 1961,
    tags: ["IIT", "Central government", "Top IIT"],
    feesPerYear: "₹2,28,000",
    avgPackage: "₹25.8L",
    seats: 1209,
    closingRank: "116",
    closingBranch: "CSE, Open, AI",
    branches: ["Computer Science", "Electrical", "Mechanical", "Mathematics & Computing"],
    img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=75",
  },
  {
    id: "iit-bombay",
    name: "Indian Institute of Technology Bombay",
    shortName: "IIT Bombay",
    type: "IIT",
    nirfRank: 3,
    rating: 4.9,
    city: "Mumbai",
    state: "Maharashtra",
    estd: 1958,
    tags: ["IIT", "Central government", "Top IIT"],
    feesPerYear: "₹2,30,000",
    avgPackage: "₹23.5L",
    seats: 1360,
    closingRank: "68",
    closingBranch: "CSE, Open, AI",
    branches: ["Computer Science", "Electrical", "Mechanical", "Civil", "Chemical"],
    img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=75",
  },
  {
    id: "nit-trichy",
    name: "National Institute of Technology Tiruchirappalli",
    shortName: "NIT Trichy",
    type: "NIT",
    nirfRank: 9,
    rating: 4.4,
    city: "Tiruchirappalli",
    state: "Tamil Nadu",
    estd: 1964,
    tags: ["NIT", "Central government", "Top NIT", "Strong coding culture"],
    feesPerYear: "₹1,49,000",
    avgPackage: "₹11.5L",
    seats: 240,
    closingRank: "1,450",
    closingBranch: "CSE, Open, AI",
    branches: ["Computer Science", "Electronics", "Mechanical", "Civil", "Electrical"],
    img: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=600&q=75",
  },
  {
    id: "nit-surathkal",
    name: "National Institute of Technology Karnataka Surathkal",
    shortName: "NIT Surathkal",
    type: "NIT",
    nirfRank: 17,
    rating: 4.5,
    city: "Mangaluru",
    state: "Karnataka",
    estd: 1960,
    tags: ["NIT", "Central government", "Top NIT"],
    feesPerYear: "₹1,52,000",
    avgPackage: "₹14.2L",
    seats: 940,
    closingRank: "1,615",
    closingBranch: "CSE, Open, AI",
    branches: ["Computer Science", "IT", "Electronics", "Mechanical", "Civil"],
    img: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=600&q=75",
  },
  {
    id: "iiit-hyderabad",
    name: "International Institute of Information Technology Hyderabad",
    shortName: "IIIT Hyderabad",
    type: "IIIT",
    nirfRank: 47,
    rating: 4.7,
    city: "Hyderabad",
    state: "Telangana",
    estd: 1998,
    tags: ["IIIT", "Research focused", "Top coding culture"],
    feesPerYear: "₹4,00,000",
    avgPackage: "₹30.0L",
    seats: 380,
    closingRank: "1,500",
    closingBranch: "CSE, Open, AI",
    branches: ["Computer Science", "Electronics & Communication"],
    img: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=600&q=75",
  },
  {
    id: "pec-chandigarh",
    name: "Punjab Engineering College Chandigarh",
    shortName: "PEC Chandigarh",
    type: "GFTI",
    nirfRank: 101,
    rating: 4.2,
    city: "Chandigarh",
    state: "Chandigarh",
    estd: 1921,
    tags: ["GFTI", "Deemed University"],
    feesPerYear: "₹1,88,000",
    avgPackage: "₹13.5L",
    seats: 750,
    closingRank: "9,800",
    closingBranch: "CSE, Open, AI",
    branches: ["Computer Science", "Electrical", "Mechanical", "Civil", "Aerospace"],
    img: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=75",
  },
];

const INSTITUTE_TYPES = [
  { label: "All colleges", value: "ALL" },
  { label: "IITs", value: "IIT" },
  { label: "NITs", value: "NIT" },
  { label: "IIITs", value: "IIIT" },
  { label: "GFTIs", value: "GFTI" },
];

const NIRF_RANGES = [
  { label: "Any rank", value: "ALL" },
  { label: "NIRF top 10", value: "1-10" },
  { label: "NIRF 11 to 25", value: "11-25" },
  { label: "NIRF 26 to 50", value: "26-50" },
  { label: "NIRF 51 to 100", value: "51-100" },
  { label: "NIRF 101 to 200", value: "101-200" },
  { label: "Not in NIRF top 200", value: "201+" },
];

const PAGE_SIZE = 6;

export default function CollegesPage() {
  const [colleges, setColleges] = useState(FALLBACK_COLLEGES);
  const [loading, setLoading] = useState(true);

  const [instituteType, setInstituteType] = useState("ALL");
  const [nirfRange, setNirfRange] = useState("ALL");
  const [selectedState, setSelectedState] = useState("ALL");
  const [branchQuery, setBranchQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("nirf");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    async function loadColleges() {
      const db = getClientDb();
      if (!isFirebaseClientConfigured() || !db) {
        if (active) setLoading(false);
        return;
      }
      try {
        const q = query(
          collection(db, "colleges"),
          where("status", "==", PUBLISH_STATUS.PUBLISHED)
        );
        const snap = await getDocs(q);
        if (active && !snap.empty) {
          const list = snap.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              ...d,
              city: d.city || d.location || "",
              branches: d.branches || d.courses || [],
              type: d.type || "IIT",
              img:
                d.img ||
                d.imageURL ||
                "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75",
            };
          });
          setColleges(list);
        }
      } catch {
        // Fallback to built-in dataset if Firestore rules or collection are not ready
      } finally {
        if (active) setLoading(false);
      }
    }
    loadColleges();
    return () => {
      active = false;
    };
  }, []);

  const typeCounts = useMemo(() => {
    const counts = { ALL: colleges.length, IIT: 0, NIT: 0, IIIT: 0, GFTI: 0 };
    for (const c of colleges) {
      const t = (c.type || "").toUpperCase();
      if (counts[t] !== undefined) counts[t] += 1;
    }
    return counts;
  }, [colleges]);

  const statesList = useMemo(() => {
    const set = new Set(colleges.map((c) => c.state).filter(Boolean));
    return Array.from(set).sort();
  }, [colleges]);

  const filteredColleges = useMemo(() => {
    return colleges
      .filter((c) => {
        if (instituteType !== "ALL" && (c.type || "").toUpperCase() !== instituteType) {
          return false;
        }
        const rank = Number(c.nirfRank);
        if (nirfRange === "1-10" && !(rank >= 1 && rank <= 10)) return false;
        if (nirfRange === "11-25" && !(rank >= 11 && rank <= 25)) return false;
        if (nirfRange === "26-50" && !(rank >= 26 && rank <= 50)) return false;
        if (nirfRange === "51-100" && !(rank >= 51 && rank <= 100)) return false;
        if (nirfRange === "101-200" && !(rank >= 101 && rank <= 200)) return false;
        if (nirfRange === "201+" && !(rank > 200 || !rank)) return false;

        if (selectedState !== "ALL" && c.state !== selectedState) return false;

        if (branchQuery.trim()) {
          const bq = branchQuery.trim().toLowerCase();
          const branches = (c.branches || []).join(" ").toLowerCase();
          const closing = (c.closingBranch || "").toLowerCase();
          if (!branches.includes(bq) && !closing.includes(bq)) return false;
        }

        if (searchQuery.trim()) {
          const sq = searchQuery.trim().toLowerCase();
          const haystack = `${c.name} ${c.shortName || ""} ${c.city || ""} ${c.state || ""}`.toLowerCase();
          if (!haystack.includes(sq)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "nirf") return (Number(a.nirfRank) || 999) - (Number(b.nirfRank) || 999);
        if (sortBy === "rating") return (Number(b.rating) || 0) - (Number(a.rating) || 0);
        if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
        return 0;
      });
  }, [colleges, instituteType, nirfRange, selectedState, branchQuery, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredColleges.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedColleges = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredColleges.slice(start, start + PAGE_SIZE);
  }, [filteredColleges, safePage]);

  return (
    <div className="min-h-screen bg-[#faf8f4]">
      {/* Top Breadcrumb & Hero */}
      <div className="border-b border-[#e8e3d9] bg-gradient-to-b from-[#f4efe4] to-[#faf8f4] py-8 md:py-12">
        <div className="container-page space-y-6">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#102860]">
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <span>›</span>
            <span className="text-[var(--text-secondary)]">
              Find the best colleges that fit your goals
            </span>
          </div>

          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#102860]">
              Find the best colleges{" "}
              <span className="block font-serif italic font-semibold text-[#9a7424]">
                that fit your goals
              </span>
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              IITs, NITs, IIITs and GFTIs: courses, fees, placements, rankings and cutoffs,
              each linked to where the number came from.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content: Sidebar + Grid */}
      <div className="container-page py-8 md:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Sidebar Filters */}
          <aside className="lg:col-span-3">
            <div className="rounded-2xl border border-[#e8e3d9] bg-white p-5 shadow-sm space-y-6">
              <div className="flex items-center gap-2 font-bold text-[#102860] text-sm">
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
              </div>

              {/* Institute Type */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Institute Type
                </p>
                <div className="space-y-1">
                  {INSTITUTE_TYPES.map((item) => {
                    const active = instituteType === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setInstituteType(item.value)}
                        className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "bg-[#eef0f8] text-[#102860] font-semibold"
                            : "text-[var(--text-secondary)] hover:bg-[#faf8f4]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`h-3.5 w-3.5 rounded-full border flex items-center justify-center ${
                              active ? "border-[#102860]" : "border-gray-300"
                            }`}
                          >
                            {active && <span className="h-2 w-2 rounded-full bg-[#102860]" />}
                          </span>
                          {item.label}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {typeCounts[item.value] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* NIRF Rank */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  NIRF Rank
                </p>
                <div className="space-y-1">
                  {NIRF_RANGES.map((item) => {
                    const active = nirfRange === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setNirfRange(item.value)}
                        className={`w-full flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "bg-[#eef0f8] text-[#102860] font-semibold"
                            : "text-[var(--text-secondary)] hover:bg-[#faf8f4]"
                        }`}
                      >
                        <span
                          className={`h-3.5 w-3.5 rounded-full border flex items-center justify-center ${
                            active ? "border-[#102860]" : "border-gray-300"
                          }`}
                        >
                          {active && <span className="h-2 w-2 rounded-full bg-[#102860]" />}
                        </span>
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* State */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  State
                </p>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full rounded-xl border border-[#e8e3d9] bg-white px-3 py-2 text-xs text-[#102860] focus:outline-none focus:ring-2 focus:ring-[#102860]/20"
                >
                  <option value="ALL">All states</option>
                  {statesList.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Branch */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Branch
                </p>
                <input
                  type="text"
                  value={branchQuery}
                  onChange={(e) => setBranchQuery(e.target.value)}
                  placeholder="e.g. computer, civil"
                  className="w-full rounded-xl border border-[#e8e3d9] bg-white px-3 py-2 text-xs text-[#102860] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#102860]/20"
                />
              </div>
            </div>
          </aside>

          {/* Right Main Area */}
          <div className="lg:col-span-9 space-y-6">
            {/* Top Search & Sort Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm font-bold text-[#102860]">
                Filter colleges{" "}
                <span className="font-normal text-[var(--text-muted)]">
                  ({filteredColleges.length}{" "}
                  {filteredColleges.length === 1 ? "college" : "colleges"})
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for colleges"
                    className="w-56 rounded-full border border-[#e8e3d9] bg-white pl-8 pr-4 py-2 text-xs text-[#102860] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#102860]/20"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-full border border-[#e8e3d9] bg-white px-4 py-2 text-xs font-medium text-[#102860] focus:outline-none focus:ring-2 focus:ring-[#102860]/20"
                >
                  <option value="nirf">Sort: NIRF rank</option>
                  <option value="rating">Sort: Highest rated</option>
                  <option value="name">Sort: Name (A-Z)</option>
                </select>
              </div>
            </div>

            {/* College Cards Grid */}
            {loading ? (
              <p className="text-sm text-[var(--text-muted)]">Loading colleges...</p>
            ) : filteredColleges.length === 0 ? (
              <div className="rounded-2xl border border-[#e8e3d9] bg-white p-10 text-center space-y-2">
                <Building2 className="h-8 w-8 mx-auto text-[var(--text-muted)]" />
                <p className="font-bold text-[#102860]">No colleges matched your filters</p>
                <p className="text-xs text-[var(--text-muted)]">
                  Try clearing some filters or searching with a different keyword.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginatedColleges.map((college) => {
                  const predictorHref = `/rank-predictor?college=${encodeURIComponent(
                    college.shortName || college.name
                  )}`;
                  return (
                    <div
                      key={college.id}
                      className="rounded-2xl border border-[#e8e3d9] bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
                    >
                      {/* Card Banner */}
                      <div className="relative h-36 bg-[#102860]">
                        <img
                          src={college.img}
                          alt={college.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                        {college.rating && (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#102860] shadow-sm">
                            <Star className="h-3 w-3 fill-[#f4a100] text-[#f4a100]" />
                            {college.rating}
                          </span>
                        )}
                        {college.nirfRank && (
                          <span className="absolute top-3 right-3 rounded-full bg-[#f4a100] px-2.5 py-0.5 text-[11px] font-bold text-[#102860]">
                            NIRF #{college.nirfRank}
                          </span>
                        )}
                        <span className="absolute -bottom-4 left-4 rounded-full border border-[#e8e3d9] bg-white px-3 py-1 text-[11px] font-bold text-[#102860] shadow-sm">
                          {college.type}
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="p-4 pt-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <h3 className="text-sm font-bold text-[#102860] leading-snug line-clamp-2">
                            {college.name}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {college.city}, {college.state}
                            </span>
                            {college.estd && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Estd. {college.estd}
                              </span>
                            )}
                          </div>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {(college.tags || []).slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-[#f4f1ea] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          {/* Stats Row */}
                          <div className="grid grid-cols-3 gap-2">
                            <div className="rounded-xl bg-[#faf8f4] p-2 text-center">
                              <p className="text-[9px] font-bold uppercase text-[var(--text-muted)]">
                                Fees / Yr
                              </p>
                              <p className="text-xs font-bold text-[#102860] truncate">
                                {college.feesPerYear || "—"}
                              </p>
                            </div>
                            <div className="rounded-xl bg-[#faf8f4] p-2 text-center">
                              <p className="text-[9px] font-bold uppercase text-[var(--text-muted)]">
                                Avg Pkg
                              </p>
                              <p className="text-xs font-bold text-[#102860] truncate">
                                {college.avgPackage || "—"}
                              </p>
                            </div>
                            <div className="rounded-xl bg-[#faf8f4] p-2 text-center">
                              <p className="text-[9px] font-bold uppercase text-[var(--text-muted)]">
                                Seats
                              </p>
                              <p className="text-xs font-bold text-[#102860] truncate">
                                {college.seats || "—"}
                              </p>
                            </div>
                          </div>

                          {/* Closing Rank */}
                          {college.closingRank && (
                            <div className="flex items-center justify-between rounded-xl border border-[#e8e3d9] px-3 py-2 text-[11px]">
                              <span className="text-[var(--text-muted)] truncate">
                                Closing rank · {college.closingBranch || "CSE, Open, AI"}
                              </span>
                              <span className="font-bold text-[#102860] shrink-0 ml-2">
                                {college.closingRank}
                              </span>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <Link
                              href={predictorHref}
                              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#102860] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1a3a85] transition-colors"
                            >
                              <span>View details</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                            <Link
                              href={predictorHref}
                              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#e8e3d9] bg-white px-3 py-2 text-xs font-semibold text-[#102860] hover:bg-[#faf8f4] transition-colors"
                            >
                              <Users className="h-3.5 w-3.5" />
                              <span>Cutoffs</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Pagination
                currentPage={safePage}
                totalItems={filteredColleges.length}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
                itemLabel="colleges"
              />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
