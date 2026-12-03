import {
  queryCollection,
  getDocumentById,
  createDocument,
  where,
  orderBy,
  limit,
} from "@/lib/firebase/firestore";
import { PUBLISH_STATUS } from "@/constants/enums";

/**
 * Client-facing Firestore read services for public website modules.
 * All queries strictly filter for published status and handle unconfigured Firebase gracefully.
 */

export async function fetchWebsiteSettings() {
  return getDocumentById("websiteSettings", "general");
}

export async function fetchHomepageSections() {
  return queryCollection("homepageContent", [
    where("status", "==", PUBLISH_STATUS.PUBLISHED),
    orderBy("displayOrder", "asc"),
  ]);
}

export async function fetchPublishedCategories() {
  return queryCollection("categories", [
    where("status", "==", PUBLISH_STATUS.PUBLISHED),
    orderBy("displayOrder", "asc"),
  ]);
}

export async function fetchCategoryBySlug(slug) {
  const results = await queryCollection("categories", [
    where("status", "==", PUBLISH_STATUS.PUBLISHED),
    where("slug", "==", slug),
    limit(1),
  ]);
  return results[0] || null;
}

export async function fetchPublishedCourses({ categoryId = null, featuredOnly = false } = {}) {
  const constraints = [where("status", "==", PUBLISH_STATUS.PUBLISHED)];
  if (categoryId) {
    constraints.push(where("categoryId", "==", categoryId));
  }
  if (featuredOnly) {
    constraints.push(where("featured", "==", true));
  }
  constraints.push(orderBy("displayOrder", "asc"));
  return queryCollection("courses", constraints);
}

export async function fetchCourseBySlug(slug) {
  const results = await queryCollection("courses", [
    where("status", "==", PUBLISH_STATUS.PUBLISHED),
    where("slug", "==", slug),
    limit(1),
  ]);
  return results[0] || null;
}

export async function fetchPublishedInternships() {
  return queryCollection("internships", [
    where("status", "==", PUBLISH_STATUS.PUBLISHED),
    orderBy("createdAt", "desc"),
  ]);
}

export async function fetchInternshipBySlug(slug) {
  const results = await queryCollection("internships", [
    where("status", "==", PUBLISH_STATUS.PUBLISHED),
    where("slug", "==", slug),
    limit(1),
  ]);
  return results[0] || null;
}

export async function fetchPublishedAcademicResources(type = null) {
  const constraints = [where("status", "==", PUBLISH_STATUS.PUBLISHED)];
  if (type) {
    constraints.push(where("type", "==", type));
  }
  constraints.push(orderBy("publicationDate", "desc"));
  return queryCollection("academicResources", constraints);
}

export async function fetchPublishedTestimonials() {
  return queryCollection("testimonials", [where("status", "==", PUBLISH_STATUS.PUBLISHED)]);
}

export async function fetchPublishedFaqs() {
  return queryCollection("faqs", [
    where("status", "==", PUBLISH_STATUS.PUBLISHED),
    orderBy("displayOrder", "asc"),
  ]);
}

export async function fetchPublishedExaminations() {
  return queryCollection("examinations", [where("status", "==", PUBLISH_STATUS.PUBLISHED)]);
}

export async function submitContactInquiry(data) {
  return createDocument("contactInquiries", {
    ...data,
    status: "New",
  });
}
