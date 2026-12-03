import { NextResponse } from "next/server";
import { verifyMsg91Otp } from "@/lib/msg91/client";
import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { checkRateLimit, getClientIp } from "@/lib/utils/rateLimit";
import { ACCOUNT_STATUS, USER_ROLES } from "@/constants/enums";

export async function POST(request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Firebase Admin SDK is not configured on the server." },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const {
      phoneNumber,
      otp,
      mode = "login", // "login" | "register"
      fullName = "",
      email = "",
      password = "",
      acceptedTerms = false,
    } = body;

    if (!phoneNumber || !otp) {
      return NextResponse.json(
        { error: "Mobile number and OTP are required." },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const limitResult = checkRateLimit(`otp-verify:${ip}:${phoneNumber}`, {
      maxRequests: 8,
      windowMs: 300_000,
    });
    if (!limitResult.allowed) {
      return NextResponse.json(
        {
          error: `Too many verification attempts. Wait ${limitResult.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    if (mode === "register") {
      if (!String(fullName).trim() || String(fullName).trim().length < 2) {
        return NextResponse.json(
          { error: "Full name is required for registration." },
          { status: 400 }
        );
      }
      if (!acceptedTerms) {
        return NextResponse.json(
          { error: "You must accept the Terms and Conditions." },
          { status: 400 }
        );
      }
    }

    // 1. Verify OTP directly with MSG91
    const { e164 } = await verifyMsg91Otp(phoneNumber, otp);

    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();

    let userRecord = null;
    try {
      userRecord = await adminAuth.getUserByPhoneNumber(e164);
    } catch (err) {
      if (err.code !== "auth/user-not-found") {
        throw err;
      }
    }

    let isNewUser = false;

    if (!userRecord) {
      if (mode !== "register") {
        return NextResponse.json(
          {
            error: "No account is registered with this mobile number. Please register first.",
            code: "USER_NOT_FOUND",
          },
          { status: 404 }
        );
      }

      isNewUser = true;
      const createPayload = {
        phoneNumber: e164,
        displayName: String(fullName).trim(),
      };
      if (email && String(email).trim()) {
        createPayload.email = String(email).trim().toLowerCase();
      }
      if (password && String(password).length >= 6) {
        createPayload.password = String(password);
      }

      userRecord = await adminAuth.createUser(createPayload);
    }

    const userRef = adminDb.collection("users").doc(userRecord.uid);
    const userSnap = await userRef.get();

    let role = USER_ROLES.STUDENT;
    let accountStatus = ACCOUNT_STATUS.ACTIVE;

    if (!userSnap.exists) {
      const cleanName = String(fullName).trim() || userRecord.displayName || "Student";
      const cleanEmail = (email ? String(email).trim().toLowerCase() : userRecord.email) || "";

      await userRef.set({
        uid: userRecord.uid,
        fullName: cleanName,
        email: cleanEmail,
        phoneNumber: e164,
        photoURL: userRecord.photoURL || "",
        role,
        accountStatus,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const profileRef = adminDb.collection("studentProfiles").doc(userRecord.uid);
      const profileSnap = await profileRef.get();
      if (!profileSnap.exists) {
        const studentCode = `EZY-${userRecord.uid.slice(0, 6).toUpperCase()}`;
        await profileRef.set({
          studentId: studentCode,
          uid: userRecord.uid,
          collegeName: "",
          department: "",
          currentYear: "",
          academicDetails: {},
          skills: [],
          resumeURL: "",
          enrolledCourseIds: [],
          updatedAt: new Date(),
        });
      }
    } else {
      const existingData = userSnap.data();
      role = existingData.role || USER_ROLES.STUDENT;
      accountStatus = existingData.accountStatus || ACCOUNT_STATUS.ACTIVE;

      if (accountStatus === ACCOUNT_STATUS.SUSPENDED) {
        return NextResponse.json(
          { error: "Your account is suspended. Contact Ezyknot support." },
          { status: 403 }
        );
      }
    }

    // Issue Firebase Custom Token so Firestore security rules recognize request.auth.uid
    const customToken = await adminAuth.createCustomToken(userRecord.uid, { role });

    return NextResponse.json({
      success: true,
      customToken,
      uid: userRecord.uid,
      role,
      isNewUser,
    });
  } catch (error) {
    const status = error.code === "auth/email-already-exists" ? 409 : 400;
    return NextResponse.json(
      { error: error.message || "OTP verification failed." },
      { status }
    );
  }
}
