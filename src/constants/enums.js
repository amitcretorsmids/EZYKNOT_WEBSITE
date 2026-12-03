/**
 * Domain Constants and Enums for Ezyknot Platform.
 */

export const USER_ROLES = {
  STUDENT: "student",
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  CONTENT_MANAGER: "content_manager",
  INTERNSHIP_MANAGER: "internship_manager",
};

export const ADMIN_ROLES = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.ADMIN,
  USER_ROLES.CONTENT_MANAGER,
  USER_ROLES.INTERNSHIP_MANAGER,
];

export const ACCOUNT_STATUS = {
  ACTIVE: "active",
  SUSPENDED: "suspended",
  PENDING: "pending",
};

export const PUBLISH_STATUS = {
  PUBLISHED: "published",
  DRAFT: "draft",
  ARCHIVED: "archived",
};

export const COURSE_LEVELS = ["Beginner", "Intermediate", "Advanced", "All Levels"];

export const COURSE_MODES = ["Online Live", "Self-Paced", "Hybrid", "Offline"];

export const COURSE_TYPES = ["Certification", "Bootcamp", "Degree Program", "Skill Track", "Free Course"];

export const WORK_MODES = ["Remote", "On-site", "Hybrid"];

export const APPLICATION_STATUS = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  SHORTLISTED: "Shortlisted",
  SELECTED: "Selected",
  REJECTED: "Rejected",
};

export const APPLICATION_STATUS_LIST = [
  APPLICATION_STATUS.SUBMITTED,
  APPLICATION_STATUS.UNDER_REVIEW,
  APPLICATION_STATUS.SHORTLISTED,
  APPLICATION_STATUS.SELECTED,
  APPLICATION_STATUS.REJECTED,
];

export const CERTIFICATE_STATUS = {
  VALID: "valid",
  REVOKED: "revoked",
  REISSUED: "reissued",
};

/**
 * Academic resource categories aligned with the Apna BEU functional reference:
 * Syllabus, PYQs, Academic Calendar, Results, Notifications, Study Materials, University Notices.
 */
export const ACADEMIC_RESOURCE_TYPES = [
  { id: "notifications", label: "Academic Notifications" },
  { id: "examinations", label: "Examination Information" },
  { id: "results", label: "Results" },
  { id: "syllabus", label: "Syllabus" },
  { id: "calendar", label: "Academic Calendar" },
  { id: "pyq", label: "Previous Year Question Papers (PYQs)" },
  { id: "study-materials", label: "Study Materials" },
  { id: "notices", label: "University Notices" },
];

export const ADMISSION_POSSIBILITY = {
  HIGH: "High Chance (Safe)",
  MODERATE: "Moderate Chance (Target)",
  LOW: "Low Chance (Ambitious)",
};

export const FILE_LIMITS = {
  IMAGE_MAX_BYTES: 5 * 1024 * 1024, // 5 MB
  PDF_MAX_BYTES: 15 * 1024 * 1024, // 15 MB
  ALLOWED_IMAGE_TYPES: ["image/jpeg", "image/png", "image/webp"],
  ALLOWED_DOCUMENT_TYPES: ["application/pdf"],
};
