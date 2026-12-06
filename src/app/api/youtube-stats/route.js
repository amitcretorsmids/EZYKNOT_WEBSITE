import { NextResponse } from "next/server";

const CHANNEL_HANDLE = "EzyKnot";
const FALLBACK_STATS = {
  subscribers: "2.35K",
  videos: "120+",
  views: "4L+",
  source: "fallback",
};

function formatCompactCount(num) {
  const n = Number(num);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 100_000) return `${(n / 100_000).toFixed(1).replace(/\.0$/, "")}L+`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(2).replace(/\.?0+$/, "")}K`;
  return String(n);
}

async function fetchFromYouTubeDataApi(apiKey) {
  const url = `https://www.googleapis.com/youtube/v3/channels?part=statistics&forHandle=${encodeURIComponent(
    CHANNEL_HANDLE
  )}&key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { next: { revalidate: 1800 } });
  if (!res.ok) return null;
  const data = await res.json();
  const stats = data?.items?.[0]?.statistics;
  if (!stats) return null;

  return {
    subscribers: formatCompactCount(stats.subscriberCount) || FALLBACK_STATS.subscribers,
    videos: stats.videoCount ? String(stats.videoCount) : FALLBACK_STATS.videos,
    views: formatCompactCount(stats.viewCount) || FALLBACK_STATS.views,
    source: "youtube-api",
  };
}

async function fetchFromChannelPage() {
  const headers = {
    "User-Agent":
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
  };

  const [homeRes, aboutRes] = await Promise.all([
    fetch(`https://www.youtube.com/@${CHANNEL_HANDLE}`, {
      headers,
      next: { revalidate: 1800 },
    }).catch(() => null),
    fetch(`https://www.youtube.com/@${CHANNEL_HANDLE}/about`, {
      headers,
      next: { revalidate: 1800 },
    }).catch(() => null),
  ]);

  const homeHtml = homeRes?.ok ? await homeRes.text() : "";
  const aboutHtml = aboutRes?.ok ? await aboutRes.text() : "";
  const combined = `${homeHtml}\n${aboutHtml}`;

  if (!combined.trim()) return null;

  const subMatch = combined.match(/"subscriberCountText":"([^"]+)"/);
  const vidMatch = combined.match(/"videoCountText":"([^"]+)"/);
  const viewMatch = combined.match(/"viewCountText":"([^"]+)"/);

  const rawSub = subMatch?.[1]?.replace(/\s*subscribers?/i, "").trim();
  const rawVid = vidMatch?.[1]?.replace(/\s*videos?/i, "").trim();
  const rawView = viewMatch?.[1]?.replace(/\s*views?/i, "").trim();

  let formattedViews = rawView;
  if (rawView) {
    const numericViews = Number(rawView.replace(/,/g, ""));
    if (Number.isFinite(numericViews) && numericViews > 0) {
      formattedViews = formatCompactCount(numericViews) || rawView;
    }
  }

  if (!rawSub && !rawVid && !formattedViews) return null;

  return {
    subscribers: rawSub || FALLBACK_STATS.subscribers,
    videos: rawVid || FALLBACK_STATS.videos,
    views: formattedViews || FALLBACK_STATS.views,
    source: "youtube-live",
  };
}

export async function GET() {
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (apiKey) {
      const apiStats = await fetchFromYouTubeDataApi(apiKey);
      if (apiStats) {
        return NextResponse.json(apiStats);
      }
    }

    const scrapedStats = await fetchFromChannelPage();
    if (scrapedStats) {
      return NextResponse.json(scrapedStats);
    }

    return NextResponse.json(FALLBACK_STATS);
  } catch {
    return NextResponse.json(FALLBACK_STATS);
  }
}
