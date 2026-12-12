import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/utils/rateLimit";
import { CERTIFICATE_STATUS } from "@/constants/enums";

/**
 * Trusted server-side certificate verification API.
 * Returns ONLY approved public fields; never exposes private student email/phone/address.
 */
const BUILTIN_CERTIFICATES = {
  "EKC/ANU1407": {
    certificateNumber: "EKC/ANU1407",
    studentName: "Anushka Verma",
    degree: "BBA",
    courseName: "HR Intern",
    domain: "HR Intern",
    fieldDomain: "Human Resource",
    trainingMode: "Offline",
    startDate: "14 July 2026",
    endDate: "14 September 2026",
    duration: "14 July 2026 – 14 Sept 2026",
    period: "14 Jul 2026 — 14 Sept 2026",
    issueDateLabel: "12 Sept 2026",
    attendance: "99%",
    performance: "97 %",
    generatedBy: "EzyKnot Careers Pvt. Ltd",
    lastUpdated: "12 Sept 2026",
    organizationName: "EzyKnot Careers Pvt. Ltd",
    orgRefId: "CORPORATE6a86acce224411787210958",
    directorName: "Kumar Shubham",
    issueDate: "2026-09-12T00:00:00.000Z",
    certificateStatus: CERTIFICATE_STATUS.VALID,
    revocationReason: null,
  },
};

function hasFirebaseAdminEnv() {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY
  );
}

function builtinOrInvalidResponse(rawNumber) {
  if (BUILTIN_CERTIFICATES[rawNumber]) {
    return NextResponse.json({
      found: true,
      status: "valid",
      certificate: BUILTIN_CERTIFICATES[rawNumber],
    });
  }
  return NextResponse.json({
    found: false,
    status: "invalid",
    message: "No certificate record matched this certificate number.",
  });
}

export async function GET(request) {
  // Read request metadata outside try/catch so Next.js cacheComponents prerender bailout works cleanly
  const ip = getClientIp(request);
  const { searchParams } = new URL(request.url);

  try {
    const rate = checkRateLimit(`cert-verify:${ip}`, { maxRequests: 30, windowMs: 60_000 });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many verification requests. Please try again shortly." },
        { status: 429 }
      );
    }

    const rawNumber = String(searchParams.get("certificateNumber") || "")
      .trim()
      .toUpperCase();

    if (!rawNumber || rawNumber.length < 4) {
      return NextResponse.json(
        { error: "Please enter a valid certificate number." },
        { status: 400 }
      );
    }

    if (!hasFirebaseAdminEnv()) {
      if (BUILTIN_CERTIFICATES[rawNumber]) {
        return builtinOrInvalidResponse(rawNumber);
      }
      return NextResponse.json(
        { error: "Certificate verification service is not yet configured." },
        { status: 503 }
      );
    }

    let docSnap = null;
    try {
      const { getAdminDb } = await import("@/lib/firebase/admin");
      const adminDb = getAdminDb();
      const lookupPromise = (async () => {
        let snap = null;
        if (!rawNumber.includes("/")) {
          snap = await adminDb.collection("certificates").doc(rawNumber).get();
        }
        if (!snap || !snap.exists) {
          const q = await adminDb
            .collection("certificates")
            .where("certificateNumber", "==", rawNumber)
            .limit(1)
            .get();
          if (!q.empty) {
            snap = q.docs[0];
          }
        }
        return snap;
      })();
      lookupPromise.catch(() => {});

      // Prevent Firestore gRPC retries from hitting Vercel's serverless timeout
      docSnap = await Promise.race([
        lookupPromise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Firestore lookup timed out")), 3000)
        ),
      ]);
    } catch {
      // Fallback to built-in certificate records if Firebase Admin/Firestore fails on runtime
      return builtinOrInvalidResponse(rawNumber);
    }

    if (!docSnap || !docSnap.exists) {
      return builtinOrInvalidResponse(rawNumber);
    }

    const data = docSnap.data();
    const isRevoked = data.status === CERTIFICATE_STATUS.REVOKED;

    return NextResponse.json({
      found: true,
      status: isRevoked ? "revoked" : "valid",
      certificate: {
        certificateNumber: data.certificateNumber || docSnap.id,
        studentName: data.studentName || "",
        degree: data.degree || "B.Tech / BBA",
        courseName: data.courseName || data.domain || "",
        domain: data.domain || data.courseName || "",
        fieldDomain: data.fieldDomain || data.domain || data.courseName || "",
        trainingMode: data.trainingMode || "Offline",
        startDate: data.startDate || "",
        endDate: data.endDate || "",
        duration: data.duration || "",
        period: data.period || data.duration || "",
        issueDateLabel: data.issueDateLabel || "",
        attendance: data.attendance || "99%",
        performance: data.performance || "97 %",
        generatedBy: data.generatedBy || data.organizationName || "EzyKnot Careers Pvt. Ltd",
        lastUpdated: data.lastUpdated || data.issueDateLabel || "",
        organizationName: data.organizationName || "EzyKnot Careers Pvt. Ltd",
        orgRefId: data.orgRefId || "CORPORATE6a86acce224411787210958",
        directorName: data.directorName || "Kumar Shubham",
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
