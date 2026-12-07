import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";

const BLOG_POSTS = [
  {
    id: "josaa-counselling-2027",
    category: "Engineering Admissions",
    title: "How to Choose Between IITs, NITs & IIITs During JoSAA Counselling",
    excerpt:
      "A practical framework to compare branch vs. college, placement trends, fees, and campus culture before locking your JoSAA choices.",
    date: "Dec 2026",
    readTime: "5 min read",
    href: "/colleges",
    img: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=75",
  },
  {
    id: "jee-rank-strategy",
    category: "JEE & Rank Strategy",
    title: "Understanding JEE Main Percentile vs. Rank: What Cutoffs Really Mean",
    excerpt:
      "Learn how category ranks, home-state quotas, and opening-closing ranks affect your chances at top NITs and IIITs.",
    date: "Dec 2026",
    readTime: "4 min read",
    href: "/rank-predictor",
    img: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=75",
  },
  {
    id: "engineering-skills-internships",
    category: "Career & Internships",
    title: "Top Skills Engineering Students Need Before Their First Internship",
    excerpt:
      "From core fundamentals to real-world projects and Git workflows — here is how to stand out in technical internship cohorts.",
    date: "Nov 2026",
    readTime: "6 min read",
    href: "/internship",
    img: "https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?auto=format&fit=crop&w=800&q=75",
  },
];

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-[#faf8f4] py-12 md:py-16">
      <div className="container-page">
        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#f4a100]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#b4690e]">
            <BookOpen className="h-3.5 w-3.5" />
            EzyKnot Blog
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#102860]">
            Engineering Guides &amp;{" "}
            <span className="font-serif italic font-semibold text-[#b4690e]">
              Career Insights
            </span>
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)]">
            Practical articles on JEE counselling, IIT/NIT admissions, branch selection, and industry-ready engineering skills.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border-default)] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative h-48 w-full overflow-hidden bg-[#102860]">
                <img
                  src={post.img}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 rounded-full bg-[#f4a100] px-3 py-1 text-[11px] font-bold text-[#102860]">
                  {post.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-4 text-xs text-[var(--text-muted)] mb-2.5">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {post.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {post.readTime}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#102860] leading-snug group-hover:text-[#b4690e] transition-colors">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)] line-clamp-3 flex-1">
                  {post.excerpt}
                </p>

                <Link
                  href={post.href}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#102860] hover:text-[#b4690e] transition-colors"
                >
                  <span>Explore more</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
