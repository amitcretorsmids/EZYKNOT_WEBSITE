import { NextResponse } from "next/server";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { isR2Configured } from "@/lib/cloudflare/r2";
import { isMsg91Configured } from "@/lib/msg91/client";

export async function GET() {
  const firebaseClient = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID
  );

  return NextResponse.json({
    ok: true,
    services: {
      firebaseClient,
      firebaseAdmin: isFirebaseAdminConfigured(),
      cloudflareR2: isR2Configured(),
      msg91: isMsg91Configured(),
    },
  });
}
