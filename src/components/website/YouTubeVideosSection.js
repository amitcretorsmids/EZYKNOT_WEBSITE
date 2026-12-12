"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getDocumentById } from "@/lib/firebase/firestore";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  MessageCircle,
  Send,
  Share2,
} from "lucide-react";

function InstagramIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const DEFAULT_VIDEOS = [
  {
    id: "LnciMWrg5rY",
    url: "https://youtu.be/LnciMWrg5rY?si=zM2p3GgHVgUzgdsQ",
    title: "JEE Main 2027 Complete Roadmap & Strategy | EzyKnot",
    category: "JEE Main",
    date: "JEE Main 2027",
  },
  {
    id: "A6n65aEr__o",
    url: "https://youtu.be/A6n65aEr__o?si=dHvRuqf_K4GwGxRO",
    title: "JEE Main 2027 Marks vs Percentile & Expected Cutoff",
    category: "JEE Main",
    date: "JEE Main 2027",
  },
  {
    id: "MMRFwO4ILfs",
    url: "https://youtu.be/MMRFwO4ILfs?si=x-GJIWUyHL6ms4Nn",
    title: "Top Engineering Colleges in India | IIT, NIT & IIIT Guide",
    category: "Engineering College",
    date: "Engineering College",
  },
  {
    id: "efc_wB2fUoc",
    url: "https://youtu.be/efc_wB2fUoc?si=mXOkvQ1IvvZ3TebU",
    title: "JEE Main 2027 Counselling & College Selection Explained",
    category: "JEE Main",
    date: "JEE Main 2027",
  },
  {
    id: "8KEkq-13rsU",
    url: "https://youtu.be/8KEkq-13rsU?si=5mygcQBlXBMdewoZ",
    title: "Best Engineering Colleges Cutoff, Fees & Placement Analysis",
    category: "Engineering College",
    date: "Engineering College",
  },
];

export default function YouTubeVideosSection() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [videos, setVideos] = useState(DEFAULT_VIDEOS);
  const [channelUrl, setChannelUrl] = useState("https://www.youtube.com/@EzyKnot");
  const [socialUrls, setSocialUrls] = useState({
    whatsappUrl: "",
    telegramUrl: "https://t.me/ezyknot",
    instagramUrl: "https://www.instagram.com/ezyknot_careers",
    facebookUrl: "",
  });
  const [titles, setTitles] = useState({});
  const [channelStats, setChannelStats] = useState({
    subscribers: "2.35K",
    videos: "120+",
    views: "4L+",
  });
  const [activeVideo, setActiveVideo] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    getDocumentById("homepageContent", "youtube")
      .then((doc) => {
        if (!mounted || !doc?.content) return;
        const c = doc.content;
        if (c.channelUrl) setChannelUrl(c.channelUrl);
        setSocialUrls({
          whatsappUrl: c.whatsappUrl || "",
          telegramUrl: c.telegramUrl || "https://t.me/ezyknot",
          instagramUrl: c.instagramUrl || "https://www.instagram.com/ezyknot_careers",
          facebookUrl: c.facebookUrl || "",
        });
        if (Array.isArray(c.videos) && c.videos.length > 0) {
          setVideos(c.videos);
        }
      })
      .catch(() => {});

    fetch("/api/youtube-stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data) {
          setChannelStats({
            subscribers: data.subscribers || "2.35K",
            videos: data.videos || "120+",
            views: data.views || "4L+",
          });
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    videos.forEach((v) => {
      fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${v.id}`
        )}&format=json`
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (mounted && data?.title) {
            setTitles((prev) => ({ ...prev, [v.id]: data.title }));
          }
        })
        .catch(() => {});
    });
    return () => {
      mounted = false;
    };
  }, [videos]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(videos.map((v) => v.category).filter(Boolean)));
    return ["All", ...unique];
  }, [videos]);

  const categoryCounts = useMemo(() => {
    const counts = { All: videos.length };
    for (const cat of categories) {
      if (cat !== "All") {
        counts[cat] = videos.filter((v) => v.category === cat).length;
      }
    }
    return counts;
  }, [videos, categories]);

  const filteredVideos = useMemo(() => {
    if (activeCategory === "All") return videos;
    return videos.filter((v) => v.category === activeCategory);
  }, [activeCategory, videos]);

  const scrollByAmount = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir * 340,
      behavior: "smooth",
    });
  };

  return (
    <section className="bg-[#102860] text-white py-14 md:py-20 border-b border-white/10">
      <div className="container-page space-y-10">
        {/* Top Row: Heading & Stats/CTA */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#f4a100]">
              <span className="h-[1.5px] w-6 bg-[#f4a100]" />
              <span>Explore our channel</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight tracking-tight text-white">
              Not just a predictor, a{" "}
              <span className="block">
                new identity of{" "}
                <span className="font-serif italic font-semibold text-[#f4a100]">
                  knowledge.
                </span>
              </span>
            </h2>

            <p className="text-sm sm:text-base text-white/75 font-medium">
              सिर्फ भविष्यवक्ता नहीं, ज्ञान की नई पहचान
            </p>

            <p className="text-xs sm:text-sm text-white/70 max-w-xl leading-relaxed pt-1">
              Exam dates, form filling, cutoffs and counselling rounds, explained step by
              step on the EzyKnot YouTube channel.
            </p>
          </div>

          <div className="space-y-5 shrink-0">
            {/* Channel Stats */}
            <div className="flex items-center gap-8">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">
                  {channelStats.subscribers}
                </p>
                <p className="text-[11px] text-white/60">Subscribers</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">
                  {channelStats.videos}
                </p>
                <p className="text-[11px] text-white/60">Videos</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">
                  {channelStats.views}
                </p>
                <p className="text-[11px] text-white/60">Views</p>
              </div>
            </div>

            {/* Explore Channel + Dummy Social Icons */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#e6a635] hover:bg-[#f4b644] px-5 py-2.5 text-xs font-bold text-[#102860] transition-colors shadow-sm"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Explore channel</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <div className="flex items-center gap-2">
                {[
                  { label: "WhatsApp", icon: MessageCircle, url: socialUrls.whatsappUrl },
                  { label: "Telegram", icon: Send, url: socialUrls.telegramUrl },
                  { label: "Instagram", icon: InstagramIcon, url: socialUrls.instagramUrl },
                  { label: "Facebook", icon: Share2, url: socialUrls.facebookUrl },
                ].map((social) => {
                  const Icon = social.icon;
                  const hasUrl = Boolean(social.url);
                  return (
                    <a
                      key={social.label}
                      href={hasUrl ? social.url : "#social-placeholder"}
                      target={hasUrl ? "_blank" : undefined}
                      rel={hasUrl ? "noopener noreferrer" : undefined}
                      onClick={hasUrl ? undefined : (e) => e.preventDefault()}
                      aria-label={social.label}
                      title={hasUrl ? social.label : `${social.label} (Set in Admin Panel)`}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Pills & Carousel Arrows */}
        <div className="space-y-4">
          <p className="text-xs font-semibold text-white/80">Latest videos</p>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-white text-[#102860]"
                        : "border border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[10px] ${
                        active ? "text-[#102860]/70" : "text-white/50"
                      }`}
                    >
                      {categoryCounts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByAmount(-1)}
                aria-label="Scroll left"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 hover:bg-white/15 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount(1)}
                aria-label="Scroll right"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 hover:bg-white/15 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Video Cards */}
        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin"
        >
          {filteredVideos.map((video) => {
            const displayTitle = titles[video.id] || video.title;
            return (
              <button
                key={video.id}
                type="button"
                onClick={() => setActiveVideo({ ...video, displayTitle })}
                className="group w-72 sm:w-80 shrink-0 snap-start text-left space-y-3 focus:outline-none"
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#102860]">
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                    alt={displayTitle}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://img.youtube.com/vi/${video.id}/mqdefault.jpg`;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e6a635] text-[#102860] shadow-lg transition-transform duration-300 group-hover:scale-110">
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    </span>
                  </div>
                </div>

                <div className="space-y-1 px-0.5">
                  <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-2 group-hover:text-[#f4a100] transition-colors">
                    {displayTitle}
                  </h3>
                  <p className="text-[11px] text-white/55">{video.date}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#102860] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3">
              <p className="text-xs sm:text-sm font-bold text-white truncate">
                {activeVideo.displayTitle}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                >
                  <span>Open on YouTube</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video"
                  className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.id}?autoplay=1`}
                title={activeVideo.displayTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
