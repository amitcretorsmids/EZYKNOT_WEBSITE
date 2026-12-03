import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { getClientStorage } from "./client";
import { FILE_LIMITS } from "@/constants/enums";

/**
 * Centralized Firebase Storage helpers with strict file type & size validation.
 */

export function validateUploadFile(file, kind = "image") {
  if (!file) {
    throw new Error("No file selected.");
  }
  if (kind === "image") {
    if (!FILE_LIMITS.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error("Only JPEG, PNG, and WebP images are allowed.");
    }
    if (file.size > FILE_LIMITS.IMAGE_MAX_BYTES) {
      throw new Error("Image size must be 5 MB or smaller.");
    }
  } else if (kind === "pdf") {
    if (!FILE_LIMITS.ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
      throw new Error("Only PDF documents are allowed.");
    }
    if (file.size > FILE_LIMITS.PDF_MAX_BYTES) {
      throw new Error("PDF size must be 15 MB or smaller.");
    }
  }
}

export async function uploadFileToStorage(file, storagePath, kind = "image", onProgress = null) {
  validateUploadFile(file, kind);
  const storage = getClientStorage();
  if (!storage) {
    throw new Error("Firebase Storage is not configured.");
  }
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const fullPath = `${storagePath}/${safeName}`;
  const storageRef = ref(storage, fullPath);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    task.on(
      "state_changed",
      (snapshot) => {
        if (onProgress && snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(pct);
        }
      },
      (error) => reject(error),
      async () => {
        const downloadURL = await getDownloadURL(task.snapshot.ref);
        resolve({ downloadURL, fullPath });
      }
    );
  });
}

export async function deleteFileFromStorage(fullPath) {
  const storage = getClientStorage();
  if (!storage || !fullPath) return;
  await deleteObject(ref(storage, fullPath));
}
