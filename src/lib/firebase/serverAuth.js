import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from "./admin";
import { hasPermission, isAdminRole } from "@/lib/permissions/roles";
import { ACCOUNT_STATUS, USER_ROLES } from "@/constants/enums";

/**
 * Server-side Firebase ID Token & Role verification (SERVER-ONLY).
 * Never trusts client-provided roles; reads authoritative role from Firestore `users/{uid}`.
 */
export async function verifyServerUser(request) {
  if (!isFirebaseAdminConfigured()) {
    throw new Error("Firebase Admin SDK is not configured.");
  }

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!token) {
    return null;
  }

  const adminAuth = getAdminAuth();
  const decoded = await adminAuth.verifyIdToken(token);
  const adminDb = getAdminDb();
  const userSnap = await adminDb.collection("users").doc(decoded.uid).get();
  const userDoc = userSnap.exists ? userSnap.data() : null;

  if (userDoc && userDoc.accountStatus === ACCOUNT_STATUS.SUSPENDED) {
    throw new Error("Account is suspended.");
  }

  return {
    uid: decoded.uid,
    email: decoded.email || userDoc?.email || "",
    phoneNumber: decoded.phone_number || userDoc?.phoneNumber || "",
    role: userDoc?.role || USER_ROLES.STUDENT,
    userDoc,
  };
}

export async function requireAuthenticatedUser(request) {
  const user = await verifyServerUser(request);
  if (!user) {
    const err = new Error("Unauthorized. Please sign in.");
    err.status = 401;
    throw err;
  }
  return user;
}

export async function requireAdminPermission(request, permission = null) {
  const user = await requireAuthenticatedUser(request);
  if (!isAdminRole(user.role)) {
    const err = new Error("Forbidden. Admin access required.");
    err.status = 403;
    throw err;
  }
  if (permission && !hasPermission(user.role, permission)) {
    const err = new Error("Forbidden. Insufficient permissions.");
    err.status = 403;
    throw err;
  }
  return user;
}

export async function writeAdminAuditLog({ adminId, action, entity, entityId, metadata = {} }) {
  if (!isFirebaseAdminConfigured()) return;
  const adminDb = getAdminDb();
  await adminDb.collection("adminActivityLogs").add({
    adminId,
    action,
    entity,
    entityId: entityId || null,
    metadata,
    timestamp: new Date(),
  });
}
