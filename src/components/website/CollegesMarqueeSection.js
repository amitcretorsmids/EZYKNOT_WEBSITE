"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const IIT_LIST = [
  { rank: 1, name: "IIT Madras", type: "IIT", img: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75" },
  { rank: 2, name: "IIT Delhi", type: "IIT", img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=75" },
  { rank: 3, name: "IIT Bombay", type: "IIT", img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=75" },
  { rank: 4, name: "IIT Kanpur", type: "IIT", img: "https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?auto=format&fit=crop&w=600&q=75" },
  { rank: 5, name: "IIT Kharagpur", type: "IIT", img: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=600&q=75" },
  { rank: 6, name: "IIT Roorkee", type: "IIT", img: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=600&q=75" },
  { rank: 7, name: "IIT Guwahati", type: "IIT", img: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=75" },
  { rank: 8, name: "IIT Hyderabad", type: "IIT", img: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=600&q=75" },
  { rank: 9, name: "IIT (BHU) Varanasi", type: "IIT", img: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=600&q=75" },
  { rank: 10, name: "IIT Indore", type: "IIT", img: "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?auto=format&fit=crop&w=600&q=75" },
  { rank: 11, name: "IIT (ISM) Dhanbad", type: "IIT", img: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75" },
  { rank: 12, name: "IIT Gandhinagar", type: "IIT", img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=75" },
  { rank: 13, name: "IIT Ropar", type: "IIT", img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=75" },
  { rank: 14, name: "IIT Patna", type: "IIT", img: "https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?auto=format&fit=crop&w=600&q=75" },
  { rank: 15, name: "IIT Jodhpur", type: "IIT", img: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=600&q=75" },
  { rank: 16, name: "IIT Bhubaneswar", type: "IIT", img: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=600&q=75" },
  { rank: 17, name: "IIT Mandi", type: "IIT", img: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=75" },
  { rank: 18, name: "IIT Tirupati", type: "IIT", img: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=600&q=75" },
  { rank: 19, name: "IIT Palakkad", type: "IIT", img: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=600&q=75" },
  { rank: 20, name: "IIT Bhilai", type: "IIT", img: "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?auto=format&fit=crop&w=600&q=75" },
  { rank: 21, name: "IIT Goa", type: "IIT", img: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75" },
  { rank: 22, name: "IIT Jammu", type: "IIT", img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=75" },
  { rank: 23, name: "IIT Dharwad", type: "IIT", img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=75" },
];

const NIT_LIST = [
  { rank: 1, name: "NIT Trichy", type: "NIT", img: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=600&q=75" },
  { rank: 2, name: "NIT Surathkal", type: "NIT", img: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=600&q=75" },
  { rank: 3, name: "NIT Rourkela", type: "NIT", img: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=75" },
  { rank: 4, name: "NIT Warangal", type: "NIT", img: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=600&q=75" },
  { rank: 5, name: "NIT Calicut", type: "NIT", img: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=600&q=75" },
  { rank: 6, name: "MNIT Jaipur", type: "NIT", img: "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?auto=format&fit=crop&w=600&q=75" },
  { rank: 7, name: "VNIT Nagpur", type: "NIT", img: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75" },
  { rank: 8, name: "NIT Kurukshetra", type: "NIT", img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=75" },
  { rank: 9, name: "MNNIT Allahabad", type: "NIT", img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=75" },
  { rank: 10, name: "NIT Durgapur", type: "NIT", img: "https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?auto=format&fit=crop&w=600&q=75" },
  { rank: 11, name: "NIT Silchar", type: "NIT", img: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=600&q=75" },
  { rank: 12, name: "SVNIT Surat", type: "NIT", img: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=600&q=75" },
  { rank: 13, name: "MANIT Bhopal", type: "NIT", img: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=75" },
  { rank: 14, name: "NIT Jalandhar", type: "NIT", img: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=600&q=75" },
  { rank: 15, name: "NIT Hamirpur", type: "NIT", img: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=600&q=75" },
  { rank: 16, name: "NIT Raipur", type: "NIT", img: "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?auto=format&fit=crop&w=600&q=75" },
  { rank: 17, name: "NIT Patna", type: "NIT", img: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75" },
  { rank: 18, name: "NIT Jamshedpur", type: "NIT", img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=75" },
  { rank: 19, name: "NIT Goa", type: "NIT", img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=75" },
  { rank: 20, name: "NIT Agartala", type: "NIT", img: "https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?auto=format&fit=crop&w=600&q=75" },
  { rank: 21, name: "NIT Meghalaya", type: "NIT", img: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=600&q=75" },
  { rank: 22, name: "NIT Srinagar", type: "NIT", img: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=600&q=75" },
  { rank: 23, name: "NIT Delhi", type: "NIT", img: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=75" },
  { rank: 24, name: "NIT Puducherry", type: "NIT", img: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=600&q=75" },
  { rank: 25, name: "NIT Uttarakhand", type: "NIT", img: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=600&q=75" },
  { rank: 26, name: "NIT Manipur", type: "NIT", img: "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?auto=format&fit=crop&w=600&q=75" },
  { rank: 27, name: "NIT Mizoram", type: "NIT", img: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=600&q=75" },
  { rank: 28, name: "NIT Nagaland", type: "NIT", img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=75" },
  { rank: 29, name: "NIT Arunachal Pradesh", type: "NIT", img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=600&q=75" },
  { rank: 30, name: "NIT Sikkim", type: "NIT", img: "https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?auto=format&fit=crop&w=600&q=75" },
  { rank: 31, name: "NIT Andhra Pradesh", type: "NIT", img: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?auto=format&fit=crop&w=600&q=75" },
];

function CollegeCard({ item }) {
  return (
    <Link
      href={`/rank-predictor?college=${encodeURIComponent(item.name)}`}
      className="group relative h-44 w-64 sm:w-72 shrink-0 overflow-hidden rounded-2xl bg-[#102860] shadow-sm transition-transform duration-300 hover:-translate-y-1"
    >
      <img
        src={item.img}
        alt={item.name}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      <span className="absolute top-3 left-3 rounded-full bg-[#f4a100] px-2.5 py-0.5 text-[11px] font-bold text-[#102860] tabular-nums">
        #{item.rank}
      </span>
      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-white truncate">{item.name}</p>
        <span className="shrink-0 rounded-full bg-white/20 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-semibold text-white">
          {item.type}
        </span>
      </div>
    </Link>
  );
}

export default function CollegesMarqueeSection() {
  const iitTrack = [...IIT_LIST, ...IIT_LIST];
  const nitTrack = [...NIT_LIST, ...NIT_LIST];

  return (
    <section className="py-14 md:py-20 bg-[#faf8f4] border-b border-[var(--border-default)] overflow-hidden">
      <div className="container-page mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#102860]">
            All IITs, NITs and IIITs,{" "}
            <span className="font-serif italic font-semibold text-[#b4690e]">
              in one place.
            </span>
          </h2>
          <p className="mt-2 max-w-xl text-sm sm:text-base text-[var(--text-secondary)]">
            Cutoffs, branches, fees and placements for every government engineering institute in JoSAA.
          </p>
        </div>

        <Link
          href="/rank-predictor"
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-[var(--border-default)] bg-white px-5 py-2.5 text-sm font-semibold text-[#102860] shadow-xs hover:border-[#102860] transition-colors"
        >
          <span>Explore all colleges</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Row 1: All 23 IITs */}
      <div className="mb-5 overflow-hidden fade-x">
        <div className="animate-marquee-x flex w-max gap-4 px-4" style={{ animationDuration: "55s" }}>
          {iitTrack.map((item, idx) => (
            <CollegeCard key={`iit-${item.rank}-${idx}`} item={item} />
          ))}
        </div>
      </div>

      {/* Row 2: All 31 NITs */}
      <div className="overflow-hidden fade-x">
        <div className="animate-marquee-x flex w-max gap-4 px-4" style={{ animationDuration: "70s" }}>
          {nitTrack.map((item, idx) => (
            <CollegeCard key={`nit-${item.rank}-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
