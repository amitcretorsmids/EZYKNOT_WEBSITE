import { getAuthBearerToken } from "@/lib/firebase/auth";
import { FILE_LIMITS } from "@/constants/enums";

/**
 * Client-side Upload Helper targeting Cloudflare R2 via `/api/storage/upload`.
 */
export function validateClientFile(file, kind = "image") {
  if (!file) {
    throw new Error("Please select a file.");
  }
  if (kind === "image") {
    if (!FILE_LIMITS.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error("Only JPEG, PNG, and WebP images are allowed.");
    }
    if (file.size > FILE_LIMITS.IMAGE_MAX_BYTES) {
      throw new Error("Image file size must be 5 MB or smaller.");
    }
  } else if (kind === "pdf") {
    if (!FILE_LIMITS.ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
      throw new Error("Only PDF documents are allowed.");
    }
    if (file.size > FILE_LIMITS.PDF_MAX_BYTES) {
      throw new Error("PDF file size must be 15 MB or smaller.");
    }
  }
}

export async function uploadFileToCloudflare(file, { folder = "general", kind = "image" } = {}) {
  validateClientFile(file, kind);
  const token = await getAuthBearerToken();
  if (!token) {
    throw new Error("You must be signed in to upload files.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);
  formData.append("kind", kind);

  const response = await fetch("/api/storage/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "File upload failed.");
  }

  return data; // { key, url }
}

export async function getAuthorizedDownloadUrl(key) {
  const token = await getAuthBearerToken();
  if (!token) {
    throw new Error("You must be signed in to download this file.");
  }
  const res = await fetch(`/api/storage/signed-url?key=${encodeURIComponent(key)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Unable to fetch download link.");
  }
  return data.url;
}
