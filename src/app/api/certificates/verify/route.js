import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { checkRateLimit, getClientIp } from "@/lib/utils/rateLimit";
import { CERTIFICATE_STATUS } from "@/constants/enums";

/**
 * Trusted server-side certificate verification API.
 * Returns ONLY approved public fields; never exposes private student email/phone/address.
 */
export async function GET(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`cert-verify:${ip}`, { maxRequests: 30, windowMs: 60_000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many verification requests. Please try again shortly." },
        { status: 429 }
      );
    }

    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Certificate verification service is not yet configured." },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const rawNumber = String(searchParams.get("certificateNumber") || "")
      .trim()
      .toUpperCase();

    if (!rawNumber || rawNumber.length < 4) {
      return NextResponse.json(
        { error: "Please enter a valid certificate number." },
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();
    let docSnap = await adminDb.collection("certificates").doc(rawNumber).get();

    if (!docSnap.exists) {
      const q = await adminDb
        .collection("certificates")
        .where("certificateNumber", "==", rawNumber)
        .limit(1)
        .get();
      if (!q.empty) {
        docSnap = q.docs[0];
      }
    }

    if (!docSnap.exists) {
      return NextResponse.json({
        found: false,
        status: "invalid",
        message: "No certificate record matched this certificate number.",
      });
    }

    const data = docSnap.data();
    const isRevoked = data.status === CERTIFICATE_STATUS.REVOKED;

    return NextResponse.json({
      found: true,
      status: isRevoked ? "revoked" : "valid",
      certificate: {
        certificateNumber: data.certificateNumber || docSnap.id,
        studentName: data.studentName || "",
        courseName: data.courseName || "",
        organizationName: data.organizationName || "Ezyknot",
        issueDate:
          typeof data.issueDate?.toDate === "function"
            ? data.issueDate.toDate().toISOString()
            : data.issueDate || null,
        certificateStatus: data.status || CERTIFICATE_STATUS.VALID,
        revocationReason: isRevoked ? data.revocationReason || "Revoked by administrator" : null,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unable to verify certificate." },
      { status: 500 }
    );
  }
}
