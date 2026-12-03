import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/firebase/serverAuth";
import { isAdminRole } from "@/lib/permissions/roles";
import { uploadBufferToR2, isR2Configured } from "@/lib/cloudflare/r2";
import { FILE_LIMITS } from "@/constants/enums";

const ADMIN_PUBLIC_FOLDERS = new Set([
  "courses",
  "categories",
  "internships",
  "academics",
  "cms",
  "testimonials",
  "certificates",
  "general",
]);

const STUDENT_PRIVATE_FOLDERS = new Set(["resumes", "avatars"]);

export async function POST(request) {
  try {
    if (!isR2Configured()) {
      return NextResponse.json(
        { error: "Cloudflare R2 storage is not configured on the server." },
        { status: 503 }
      );
    }

    const user = await requireAuthenticatedUser(request);
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "general").replace(/[^a-zA-Z0-9_-]/g, "");
    const kind = String(formData.get("kind") || "image");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "No valid file uploaded." }, { status: 400 });
    }

    // Enforce file MIME type and size restrictions
    if (kind === "pdf") {
      if (!FILE_LIMITS.ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
        return NextResponse.json({ error: "Only PDF documents are allowed." }, { status: 400 });
      }
      if (file.size > FILE_LIMITS.PDF_MAX_BYTES) {
        return NextResponse.json({ error: "PDF size must be 15 MB or smaller." }, { status: 400 });
      }
    } else {
      if (!FILE_LIMITS.ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: "Only JPEG, PNG, and WebP images are allowed." },
          { status: 400 }
        );
      }
      if (file.size > FILE_LIMITS.IMAGE_MAX_BYTES) {
        return NextResponse.json({ error: "Image size must be 5 MB or smaller." }, { status: 400 });
      }
    }

    let objectKey;
    let isPublic = false;

    if (STUDENT_PRIVATE_FOLDERS.has(folder)) {
      isPublic = folder === "avatars";
      const safeName = `${Date.now()}_${String(file.name || "file").replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      objectKey = `students/${user.uid}/${folder}/${safeName}`;
    } else if (ADMIN_PUBLIC_FOLDERS.has(folder)) {
      if (!isAdminRole(user.role)) {
        return NextResponse.json(
          { error: "Forbidden. Only administrators can upload platform assets." },
          { status: 403 }
        );
      }
      isPublic = folder !== "certificates";
      const safeName = `${Date.now()}_${String(file.name || "asset").replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      objectKey = `public/${folder}/${safeName}`;
    } else {
      return NextResponse.json({ error: "Invalid upload folder." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadBufferToR2({
      buffer,
      key: objectKey,
      contentType: file.type,
      isPublic,
    });

    return NextResponse.json({
      success: true,
      key: uploaded.key,
      url: uploaded.url || `/api/storage/signed-url?key=${encodeURIComponent(uploaded.key)}`,
    });
  } catch (error) {
    const status = error.status || 400;
    return NextResponse.json({ error: error.message || "Upload failed." }, { status });
  }
}
