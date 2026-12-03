import { initializeApp, getApps, cert, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

/**
 * Firebase Admin SDK Initialization (SERVER-ONLY).
 * Never import this file from a "use client" module.
 */

export function isFirebaseAdminConfigured() {
  return Boolean(
    process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY
  );
}

function getPrivateKey() {
  const rawKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY || "";
  return rawKey.replace(/\\n/g, "\n");
}

export function getFirebaseAdminApp() {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: getPrivateKey(),
    }),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || undefined,
  });
}

export function getAdminAuth() {
  const app = getFirebaseAdminApp();
  if (!app) {
    throw new Error("Firebase Admin SDK is not configured. Check server environment variables.");
  }
  return getAuth(app);
}

export function getAdminDb() {
  const app = getFirebaseAdminApp();
  if (!app) {
    throw new Error("Firebase Admin SDK is not configured. Check server environment variables.");
  }
  return getFirestore(app);
}

export function getAdminStorage() {
  const app = getFirebaseAdminApp();
  if (!app) {
    throw new Error("Firebase Admin SDK is not configured. Check server environment variables.");
  }
  return getStorage(app);
}
