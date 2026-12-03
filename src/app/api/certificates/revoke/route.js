import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { requireAdminPermission, writeAdminAuditLog } from "@/lib/firebase/serverAuth";
import { CERTIFICATE_STATUS } from "@/constants/enums";

export async function POST(request) {
  try {
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Firebase Admin SDK is not configured." },
        { status: 503 }
      );
    }

    const adminUser = await requireAdminPermission(request, "certificates:manage");
    const body = await request.json().catch(() => ({}));
    const { certificateNumber, action = "revoke", reason = "" } = body;

    if (!certificateNumber) {
      return NextResponse.json(
        { error: "Certificate number is required." },
        { status: 400 }
      );
    }

    const adminDb = getAdminDb();
    const certRef = adminDb.collection("certificates").doc(certificateNumber);
    const snap = await certRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Certificate not found." }, { status: 404 });
    }

    const nextStatus =
      action === "reissue" ? CERTIFICATE_STATUS.REISSUED : CERTIFICATE_STATUS.REVOKED;

    await certRef.update({
      status: nextStatus,
      revocationReason: action === "reissue" ? null : reason || "Revoked by administrator",
      updatedAt: new Date(),
    });

    await writeAdminAuditLog({
      adminId: adminUser.uid,
      action: action === "reissue" ? "REISSUE_CERTIFICATE" : "REVOKE_CERTIFICATE",
      entity: "certificates",
      entityId: certificateNumber,
      metadata: { reason },
    });

    return NextResponse.json({ success: true, status: nextStatus });
  } catch (error) {
    const status = error.status || 400;
    return NextResponse.json(
      { error: error.message || "Unable to update certificate status." },
      { status }
    );
  }
}
