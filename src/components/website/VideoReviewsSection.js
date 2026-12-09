"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Play, Star, Video, X } from "lucide-react";
import { getDocumentById } from "@/lib/firebase/firestore";

const DEFAULT_VIDEO_REVIEWS = [
  {
    id: "vr-1",
    videoId: "LnciMWrg5rY",
    videoUrl: "https://youtu.be/LnciMWrg5rY",
    studentName: "Aarav Sharma",
    program: "JEE Main & NIT Counselling",
    rating: 5,
    quote: "EzyKnot's rank predictor and counselling videos helped me shortlist the right NIT branch.",
  },
  {
    id: "vr-2",
    videoId: "A6n65aEr__o",
    videoUrl: "https://youtu.be/A6n65aEr__o",
    studentName: "Priya Verma",
    program: "Full Stack Engineering",
    rating: 5,
    quote: "The structured modules, mentor feedback, and verified QR certificate boosted my placement prep.",
  },
  {
    id: "vr-3",
    videoId: "MMRFwO4ILfs",
    videoUrl: "https://youtu.be/MMRFwO4ILfs",
    studentName: "Rohan Gupta",
    program: "Data Science & Analytics",
    rating: 5,
    quote: "Clear guidance on college cutoffs and practical projects that actually matter in interviews.",
  },
  {
    id: "vr-4",
    videoId: "efc_wB2fUoc",
    videoUrl: "https://youtu.be/efc_wB2fUoc",
    studentName: "Sneha Patel",
    program: "Engineering Internship Track",
    rating: 5,
    quote: "From internship application to certificate verification, everything worked seamlessly in one place.",
  },
];

function extractYouTubeId(url) {
  const match = String(url || "").match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : "";
}

export default function VideoReviewsSection() {
  const [reviews, setReviews] = useState(DEFAULT_VIDEO_REVIEWS);
  const [activeReview, setActiveReview] = useState(null);

  useEffect(() => {
    let mounted = true;
    getDocumentById("homepageContent", "videoReviews")
      .then((doc) => {
        if (mounted && Array.isArray(doc?.content?.reviews) && doc.content.reviews.length > 0) {
          setReviews(doc.content.reviews);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="border-t border-[var(--border-default)] bg-[#faf8f4] py-14 md:py-18">
      <div className="container-page space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f4a100]/40 bg-[#f4a100]/15 px-3 py-1 text-xs font-semibold text-[#102860]">
              <Video className="h-3.5 w-3.5 text-[#f4a100]" />
              <span>Student Video Stories</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#102860] sm:text-3xl">
              Hear Directly From EzyKnot Students
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Watch real student experiences across courses, internships, and college admissions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {reviews.map((item) => {
            const ytId = item.videoId || extractYouTubeId(item.videoUrl);
            const thumb =
              item.thumbnailURL ||
              (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : "");

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveReview({ ...item, ytId })}
                className="group relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[#102860] text-left shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer focus:outline-none"
              >
                {thumb ? (
                  <img
                    src={thumb}
                    alt={`${item.studentName} short video review`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/60">
                    <Video className="h-10 w-10" />
                  </div>
                )}

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/15" />

                {/* Top Badge */}
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-sm px-2.5 py-1 text-[10px] font-semibold text-white">
                  <Play className="h-2.5 w-2.5 fill-[#f4a100] text-[#f4a100]" />
                  <span>Short Review</span>
                </span>

                {/* Center Play Button */}
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f4a100] text-[#102860] shadow-lg transition-transform duration-300 group-hover:scale-110">
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </span>
                </span>

                {/* Bottom Info Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 space-y-1.5">
                  <div className="flex items-center gap-0.5 text-[#f4a100]">
                    {Array.from({ length: Number(item.rating || 5) }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-white/90 line-clamp-2 leading-snug">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="pt-1">
                    <p className="text-sm font-bold text-white truncate">{item.studentName}</p>
                    <p className="text-[11px] text-white/70 truncate">{item.program}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Vertical Short Video Player Modal */}
      {activeReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveReview(null)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-2xl border border-white/15 bg-[#102860] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white">
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{activeReview.studentName}</p>
                <p className="text-[11px] text-white/70 truncate">{activeReview.program}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {activeReview.videoUrl && (
                  <a
                    href={activeReview.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveReview(null)}
                  aria-label="Close video"
                  className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="aspect-[9/16] max-h-[78vh] w-full bg-black">
              {activeReview.ytId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${activeReview.ytId}?autoplay=1`}
                  title={activeReview.studentName}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <video
                  src={activeReview.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
