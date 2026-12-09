"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Save, Upload, Plus, Trash2 } from "lucide-react";
import {
  getDocumentById,
  createDocument,
  updateDocument,
  queryCollection,
  deleteDocument,
} from "@/lib/firebase/firestore";
import { uploadFileToCloudflare } from "@/lib/storage/upload";
import { PUBLISH_STATUS } from "@/constants/enums";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import Textarea from "@/components/common/Textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/common/Card";

export default function AdminHomepagePage() {
  const [hero, setHero] = useState({
    badge: "",
    title: "",
    subtitle: "",
    imageURL: "",
    primaryCtaLabel: "Explore Programs",
    secondaryCtaLabel: "Explore Internships",
    secondaryCtaHref: "/internship",
  });
  const [stats, setStats] = useState({
    stat1Value: "",
    stat1Label: "Published Programs",
    stat2Value: "",
    stat2Label: "Skill Categories",
    stat3Value: "",
    stat3Label: "Internship Tracks",
    stat4Value: "QR & ID",
    stat4Label: "Credential Verification",
  });
  const [testimonials, setTestimonials] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [newTest, setNewTest] = useState({ studentName: "", message: "", rating: 5 });
  const [newFaq, setNewFaq] = useState({ question: "", answer: "", displayOrder: 1 });
  const [youtube, setYoutube] = useState({
    channelUrl: "https://www.youtube.com/@EzyKnot",
    whatsappUrl: "",
    telegramUrl: "",
    instagramUrl: "",
    facebookUrl: "",
    videos: [],
  });
  const [newVideo, setNewVideo] = useState({
    url: "",
    title: "",
    category: "JEE Main",
    date: "JEE Main 2027",
  });
  const [videoReviews, setVideoReviews] = useState([]);
  const [newVideoReview, setNewVideoReview] = useState({
    videoUrl: "",
    studentName: "",
    program: "",
    rating: 5,
    quote: "",
  });
  const [saving, setSaving] = useState(false);

  const extractYouTubeId = (url) => {
    const match = String(url || "").match(
      /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : "";
  };

  const loadAll = async () => {
    const [heroDoc, statsDoc, ytDoc, vrDoc, testList, faqList] = await Promise.all([
      getDocumentById("homepageContent", "hero").catch(() => null),
      getDocumentById("homepageContent", "stats").catch(() => null),
      getDocumentById("homepageContent", "youtube").catch(() => null),
      getDocumentById("homepageContent", "videoReviews").catch(() => null),
      queryCollection("testimonials").catch(() => []),
      queryCollection("faqs").catch(() => []),
    ]);
    if (heroDoc?.content) setHero((prev) => ({ ...prev, ...heroDoc.content }));
    if (statsDoc?.content) setStats((prev) => ({ ...prev, ...statsDoc.content }));
    if (ytDoc?.content) setYoutube((prev) => ({ ...prev, ...ytDoc.content }));
    if (Array.isArray(vrDoc?.content?.reviews)) setVideoReviews(vrDoc.content.reviews);
    setTestimonials(testList);
    setFaqs(faqList);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      getDocumentById("homepageContent", "hero").catch(() => null),
      getDocumentById("homepageContent", "stats").catch(() => null),
      getDocumentById("homepageContent", "youtube").catch(() => null),
      getDocumentById("homepageContent", "videoReviews").catch(() => null),
      queryCollection("testimonials").catch(() => []),
      queryCollection("faqs").catch(() => []),
    ]).then(([heroDoc, statsDoc, ytDoc, vrDoc, testList, faqList]) => {
      if (!active) return;
      if (heroDoc?.content) setHero((prev) => ({ ...prev, ...heroDoc.content }));
      if (statsDoc?.content) setStats((prev) => ({ ...prev, ...statsDoc.content }));
      if (ytDoc?.content) setYoutube((prev) => ({ ...prev, ...ytDoc.content }));
      if (Array.isArray(vrDoc?.content?.reviews)) setVideoReviews(vrDoc.content.reviews);
      setTestimonials(testList);
      setFaqs(faqList);
    });
    return () => {
      active = false;
    };
  }, []);

  const saveSection = async (sectionId, content, displayOrder) => {
    const existing = await getDocumentById("homepageContent", sectionId);
    const payload = {
      section: sectionId,
      content,
      status: PUBLISH_STATUS.PUBLISHED,
      displayOrder,
    };
    if (existing) {
      await updateDocument("homepageContent", sectionId, payload);
    } else {
      await createDocument("homepageContent", payload, sectionId);
    }
  };

  const saveHero = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSection("hero", hero, 1);
      toast.success("Homepage hero updated.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveStats = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSection("stats", stats, 2);
      toast.success("Stats banner updated.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleHeroImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadFileToCloudflare(file, { folder: "cms", kind: "image" });
      setHero((prev) => ({ ...prev, imageURL: uploaded.url }));
      toast.success("Hero image uploaded to Cloudflare R2!");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const addTestimonial = async (e) => {
    e.preventDefault();
    if (!newTest.studentName || !newTest.message) return;
    await createDocument("testimonials", {
      ...newTest,
      rating: Number(newTest.rating || 5),
      status: PUBLISH_STATUS.PUBLISHED,
    });
    setNewTest({ studentName: "", message: "", rating: 5 });
    toast.success("Testimonial added.");
    loadAll();
  };

  const addFaq = async (e) => {
    e.preventDefault();
    if (!newFaq.question || !newFaq.answer) return;
    await createDocument("faqs", {
      ...newFaq,
      displayOrder: Number(newFaq.displayOrder || 1),
      status: PUBLISH_STATUS.PUBLISHED,
    });
    setNewFaq({ question: "", answer: "", displayOrder: 1 });
    toast.success("FAQ added.");
    loadAll();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Homepage Management</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage Hero section, Stats banner, testimonials, and FAQs dynamically.
        </p>
      </div>

      {/* Hero CMS */}
      <Card>
        <CardHeader>
          <CardTitle>Hero Section</CardTitle>
          <CardDescription>
            Leave Hero Image URL blank to display the interactive Callback Guidance card on the homepage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveHero} className="space-y-4">
            <Input
              label="Top Badge Text"
              value={hero.badge}
              onChange={(e) => setHero({ ...hero, badge: e.target.value })}
            />
            <Input
              label="Hero Headline"
              value={hero.title}
              onChange={(e) => setHero({ ...hero, title: e.target.value })}
            />
            <Textarea
              label="Hero Subtitle"
              rows={3}
              value={hero.subtitle}
              onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Primary CTA Label"
                value={hero.primaryCtaLabel}
                onChange={(e) => setHero({ ...hero, primaryCtaLabel: e.target.value })}
              />
              <Input
                label="Secondary CTA Label"
                value={hero.secondaryCtaLabel}
                onChange={(e) => setHero({ ...hero, secondaryCtaLabel: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Input
                label="Hero Image URL (Optional)"
                value={hero.imageURL}
                onChange={(e) => setHero({ ...hero, imageURL: e.target.value })}
              />
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-[var(--brand-primary)]">
                <Upload className="h-3.5 w-3.5" />
                Upload Hero Image to Cloudflare R2
                <input type="file" accept="image/*" className="sr-only" onChange={handleHeroImage} />
              </label>
            </div>
            <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
              Save Hero Section
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Stats Strip CMS */}
      <Card>
        <CardHeader>
          <CardTitle>Stats &amp; Highlights Strip</CardTitle>
          <CardDescription>Contrasting bar directly beneath the Hero section.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveStats} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Input
                  label="Stat 1 Value"
                  placeholder="e.g. 50+"
                  value={stats.stat1Value}
                  onChange={(e) => setStats({ ...stats, stat1Value: e.target.value })}
                />
                <Input
                  label="Stat 1 Label"
                  value={stats.stat1Label}
                  onChange={(e) => setStats({ ...stats, stat1Label: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Input
                  label="Stat 2 Value"
                  placeholder="e.g. 12+"
                  value={stats.stat2Value}
                  onChange={(e) => setStats({ ...stats, stat2Value: e.target.value })}
                />
                <Input
                  label="Stat 2 Label"
                  value={stats.stat2Label}
                  onChange={(e) => setStats({ ...stats, stat2Label: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Input
                  label="Stat 3 Value"
                  placeholder="e.g. 25+"
                  value={stats.stat3Value}
                  onChange={(e) => setStats({ ...stats, stat3Value: e.target.value })}
                />
                <Input
                  label="Stat 3 Label"
                  value={stats.stat3Label}
                  onChange={(e) => setStats({ ...stats, stat3Label: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Input
                  label="Stat 4 Value"
                  value={stats.stat4Value}
                  onChange={(e) => setStats({ ...stats, stat4Value: e.target.value })}
                />
                <Input
                  label="Stat 4 Label"
                  value={stats.stat4Label}
                  onChange={(e) => setStats({ ...stats, stat4Label: e.target.value })}
                />
              </div>
            </div>
            <Button type="submit" loading={saving} leftIcon={<Save className="h-4 w-4" />}>
              Save Stats Banner
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Testimonials & FAQs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Student Testimonials</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={addTestimonial} className="space-y-3 border-b border-[var(--border-default)] pb-4">
              <Input
                placeholder="Student Name"
                value={newTest.studentName}
                onChange={(e) => setNewTest({ ...newTest, studentName: e.target.value })}
              />
              <Textarea
                placeholder="Testimonial quote..."
                rows={2}
                value={newTest.message}
                onChange={(e) => setNewTest({ ...newTest, message: e.target.value })}
              />
              <Button size="sm" type="submit" leftIcon={<Plus className="h-3.5 w-3.5" />}>
                Add Testimonial
              </Button>
            </form>
            <div className="space-y-2">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold">{t.studentName}</p>
                    <p className="text-[var(--text-secondary)]">{t.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDocument("testimonials", t.id);
                      loadAll();
                    }}
                    className="text-[var(--status-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={addFaq} className="space-y-3 border-b border-[var(--border-default)] pb-4">
              <Input
                placeholder="Question"
                value={newFaq.question}
                onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
              />
              <Textarea
                placeholder="Answer..."
                rows={2}
                value={newFaq.answer}
                onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
              />
              <Button size="sm" type="submit" leftIcon={<Plus className="h-3.5 w-3.5" />}>
                Add FAQ
              </Button>
            </form>
            <div className="space-y-2">
              {faqs.map((f) => (
                <div
                  key={f.id}
                  className="flex items-start justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold">{f.question}</p>
                    <p className="text-[var(--text-secondary)]">{f.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDocument("faqs", f.id);
                      loadAll();
                    }}
                    className="text-[var(--status-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* YouTube Channel & Videos Manager */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">YouTube Channel &amp; Video Cards</CardTitle>
          <CardDescription>
            Manage channel URL, social links, and featured YouTube video cards shown on the homepage.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input
              label="YouTube Channel URL"
              value={youtube.channelUrl}
              onChange={(e) => setYoutube({ ...youtube, channelUrl: e.target.value })}
            />
            <Input
              label="WhatsApp URL (optional)"
              value={youtube.whatsappUrl}
              onChange={(e) => setYoutube({ ...youtube, whatsappUrl: e.target.value })}
            />
            <Input
              label="Telegram URL (optional)"
              value={youtube.telegramUrl}
              onChange={(e) => setYoutube({ ...youtube, telegramUrl: e.target.value })}
            />
            <Input
              label="Instagram URL (optional)"
              value={youtube.instagramUrl}
              onChange={(e) => setYoutube({ ...youtube, instagramUrl: e.target.value })}
            />
            <Input
              label="Facebook URL (optional)"
              value={youtube.facebookUrl}
              onChange={(e) => setYoutube({ ...youtube, facebookUrl: e.target.value })}
            />
          </div>

          <div className="border-t border-[var(--border-default)] pt-4 space-y-3">
            <p className="text-xs font-semibold text-[var(--text-secondary)]">Add Video Card</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Input
                placeholder="YouTube Video URL (youtu.be/...)"
                value={newVideo.url}
                onChange={(e) => setNewVideo({ ...newVideo, url: e.target.value })}
              />
              <Input
                placeholder="Fallback Title"
                value={newVideo.title}
                onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
              />
              <Input
                placeholder="Category (e.g. JEE Main)"
                value={newVideo.category}
                onChange={(e) => setNewVideo({ ...newVideo, category: e.target.value })}
              />
              <Input
                placeholder="Date / Tag (e.g. JEE Main 2027)"
                value={newVideo.date}
                onChange={(e) => setNewVideo({ ...newVideo, date: e.target.value })}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                size="sm"
                variant="outline"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => {
                  const id = extractYouTubeId(newVideo.url);
                  if (!id) return toast.error("Please enter a valid YouTube video URL.");
                  const updated = [
                    ...(youtube.videos || []),
                    {
                      id,
                      url: newVideo.url.trim(),
                      title: newVideo.title.trim() || "EzyKnot Video",
                      category: newVideo.category.trim() || "JEE Main",
                      date: newVideo.date.trim() || "JEE Main 2027",
                    },
                  ];
                  setYoutube({ ...youtube, videos: updated });
                  setNewVideo({ url: "", title: "", category: "JEE Main", date: "JEE Main 2027" });
                }}
              >
                Add Video to List
              </Button>
              <Button
                type="button"
                size="sm"
                loading={saving}
                leftIcon={<Save className="h-3.5 w-3.5" />}
                onClick={async () => {
                  setSaving(true);
                  try {
                    await saveSection("youtube", youtube, 3);
                    toast.success("YouTube section saved.");
                  } catch (err) {
                    toast.error(err.message);
                  } finally {
                    setSaving(false);
                  }
                }}
              >
                Save YouTube Section
              </Button>
            </div>
          </div>

          {(youtube.videos || []).length > 0 && (
            <div className="space-y-2">
              {youtube.videos.map((v, idx) => (
                <div
                  key={`${v.id}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{v.title}</p>
                    <p className="text-[var(--text-muted)] truncate">
                      {v.category} • {v.date} • {v.url}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = youtube.videos.filter((_, i) => i !== idx);
                      setYoutube({ ...youtube, videos: next });
                    }}
                    className="text-[var(--status-danger)] cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Student Video Reviews Manager */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Student Video Reviews</CardTitle>
          <CardDescription>
            Manage student video reviews shown above the bottom CTA on the homepage (supports YouTube &amp; MP4 links).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Input
              placeholder="Video URL (YouTube or MP4)"
              value={newVideoReview.videoUrl}
              onChange={(e) => setNewVideoReview({ ...newVideoReview, videoUrl: e.target.value })}
            />
            <Input
              placeholder="Student Name"
              value={newVideoReview.studentName}
              onChange={(e) => setNewVideoReview({ ...newVideoReview, studentName: e.target.value })}
            />
            <Input
              placeholder="Course / College (e.g. NIT Trichy)"
              value={newVideoReview.program}
              onChange={(e) => setNewVideoReview({ ...newVideoReview, program: e.target.value })}
            />
            <Input
              type="number"
              min="1"
              max="5"
              placeholder="Rating (1-5)"
              value={newVideoReview.rating}
              onChange={(e) => setNewVideoReview({ ...newVideoReview, rating: Number(e.target.value) })}
            />
          </div>
          <Textarea
            rows={2}
            placeholder="Short student review quote..."
            value={newVideoReview.quote}
            onChange={(e) => setNewVideoReview({ ...newVideoReview, quote: e.target.value })}
          />
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                if (!newVideoReview.videoUrl.trim() || !newVideoReview.studentName.trim()) {
                  return toast.error("Video URL and Student Name are required.");
                }
                const videoId = extractYouTubeId(newVideoReview.videoUrl);
                const updated = [
                  ...videoReviews,
                  {
                    id: `vr-${Date.now()}`,
                    videoId,
                    videoUrl: newVideoReview.videoUrl.trim(),
                    studentName: newVideoReview.studentName.trim(),
                    program: newVideoReview.program.trim() || "EzyKnot Student",
                    rating: Number(newVideoReview.rating || 5),
                    quote: newVideoReview.quote.trim(),
                  },
                ];
                setVideoReviews(updated);
                setNewVideoReview({ videoUrl: "", studentName: "", program: "", rating: 5, quote: "" });
              }}
            >
              Add Video Review
            </Button>
            <Button
              type="button"
              size="sm"
              loading={saving}
              leftIcon={<Save className="h-3.5 w-3.5" />}
              onClick={async () => {
                setSaving(true);
                try {
                  await saveSection("videoReviews", { reviews: videoReviews }, 4);
                  toast.success("Video reviews saved.");
                } catch (err) {
                  toast.error(err.message);
                } finally {
                  setSaving(false);
                }
              }}
            >
              Save Video Reviews
            </Button>
          </div>

          {videoReviews.length > 0 && (
            <div className="space-y-2">
              {videoReviews.map((vr, idx) => (
                <div
                  key={vr.id || idx}
                  className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">
                      {vr.studentName} — {vr.program} ({vr.rating}★)
                    </p>
                    <p className="text-[var(--text-muted)] truncate">{vr.quote || vr.videoUrl}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setVideoReviews(videoReviews.filter((_, i) => i !== idx))}
                    className="text-[var(--status-danger)] cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
