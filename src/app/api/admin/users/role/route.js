import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPermission, writeAdminAuditLog } from "@/lib/firebase/serverAuth";
import { USER_ROLES } from "@/constants/enums";

export async function POST(request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Firebase Admin SDK is not configured." },
        { status: 503 }
      );
    }

    const adminUser = await requireAdminPermission(request, "admins:manage");
    const body = await request.json().catch(() => ({}));
    const { targetUid, role, accountStatus } = body;

    if (!targetUid) {
      return NextResponse.json({ error: "Target user UID is required." }, { status: 400 });
    }

    const validRoles = Object.values(USER_ROLES);
    if (role && !validRoles.includes(role)) {
      return NextResponse.json({ error: "Invalid role specified." }, { status: 400 });
    }

    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();

    const updates = { updatedAt: new Date() };
    if (role) {
      updates.role = role;
      await adminAuth.setCustomUserClaims(targetUid, { role });
    }
    if (accountStatus) {
      updates.accountStatus = accountStatus;
    }

    await adminDb.collection("users").doc(targetUid).update(updates);

    await writeAdminAuditLog({
      adminId: adminUser.uid,
      action: "UPDATE_USER_ROLE_OR_STATUS",
      entity: "users",
      entityId: targetUid,
      metadata: updates,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    const status = error.status || 400;
    return NextResponse.json({ error: error.message || "Update failed." }, { status });
  }
}
