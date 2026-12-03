import { SITE_CONFIG } from "@/config/site";

export default function sitemap() {
  const baseUrl = SITE_CONFIG.url.replace(/\/+$/, "");
  const routes = [
    "",
    "/courses",
    "/categories",
    "/internship",
    "/rank-predictor",
    "/verify-certificate",
    "/about",
    "/contact",
    "/login",
    "/register",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
