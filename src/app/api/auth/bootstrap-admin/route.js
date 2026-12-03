import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { ACCOUNT_STATUS, USER_ROLES } from "@/constants/enums";

/**
 * Secure one-time Super Admin bootstrap endpoint.
 * Requires SUPER_ADMIN_BOOTSTRAP_SECRET header and checks that no active super_admin exists yet.
 */
export async function POST(request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Firebase Admin SDK is not configured." },
        { status: 503 }
      );
    }

    const expectedSecret = process.env.SUPER_ADMIN_BOOTSTRAP_SECRET;
    const providedSecret = request.headers.get("x-bootstrap-secret");

    if (!expectedSecret || providedSecret !== expectedSecret) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    const adminDb = getAdminDb();
    const existingSuperAdmins = await adminDb
      .collection("users")
      .where("role", "==", USER_ROLES.SUPER_ADMIN)
      .limit(1)
      .get();

    if (!existingSuperAdmins.empty) {
      return NextResponse.json(
        { error: "A Super Admin already exists. Manage additional admins from the Admin Panel." },
        { status: 409 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { uid, fullName = "Super Admin", email = "", phoneNumber = "" } = body;

    if (!uid) {
      return NextResponse.json({ error: "Target user uid is required." }, { status: 400 });
    }

    const adminAuth = getAdminAuth();
    const authUser = await adminAuth.getUser(uid);
    await adminAuth.setCustomUserClaims(uid, { role: USER_ROLES.SUPER_ADMIN });

    await adminDb
      .collection("users")
      .doc(uid)
      .set(
        {
          uid,
          fullName: fullName || authUser.displayName || "Super Admin",
          email: email || authUser.email || "",
          phoneNumber: phoneNumber || authUser.phoneNumber || "",
          role: USER_ROLES.SUPER_ADMIN,
          accountStatus: ACCOUNT_STATUS.ACTIVE,
          updatedAt: new Date(),
          createdAt: new Date(),
        },
        { merge: true }
      );

    return NextResponse.json({
      success: true,
      uid,
      role: USER_ROLES.SUPER_ADMIN,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to provision Super Admin." },
      { status: 400 }
    );
  }
}
