import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/firebase/serverAuth";
import { isAdminRole } from "@/lib/permissions/roles";
import { getSignedDownloadUrl, isR2Configured } from "@/lib/cloudflare/r2";

export async function GET(request) {
  try {
    if (!isR2Configured()) {
      return NextResponse.json(
        { error: "Cloudflare R2 storage is not configured." },
        { status: 503 }
      );
    }

    const user = await requireAuthenticatedUser(request);
    const { searchParams } = new URL(request.url);
    const key = String(searchParams.get("key") || "").replace(/^\/+/, "");

    if (!key) {
      return NextResponse.json({ error: "Object key is required." }, { status: 400 });
    }

    // Prevent students from accessing other students' private files (e.g., resumes)
    if (key.startsWith("students/")) {
      const segments = key.split("/");
      const ownerUid = segments[1];
      if (ownerUid !== user.uid && !isAdminRole(user.role)) {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
    }

    const signedUrl = await getSignedDownloadUrl(key, 300);
    return NextResponse.json({ url: signedUrl });
  } catch (error) {
    const status = error.status || 400;
    return NextResponse.json({ error: error.message || "Failed to generate URL." }, { status });
  }
}
